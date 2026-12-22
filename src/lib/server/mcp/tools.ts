/**
 * Định nghĩa + thực thi tool MCP cấp tài khoản.
 *  - Đọc (scope charts:read): list_charts, get_chart, get_palace, get_period, get_timeline, get_can_xuong, get_discipline,
 *    get_lens, list_chart_history, list_saved_readings, get_saved_reading, lookup_knowledge, search_knowledge, get_skill.
 *  - Ghi (scope charts:write): create_chart, update_chart (mỗi lần ghi tạo một phiên bản trong lịch sử, chủ khôi phục
 *    được ở trang Kết nối của lá số), set_lens (cách luận — tùy chọn đọc, không phải dữ liệu lá số, không tạo phiên bản).
 *    KHÔNG có tool xoá, không đổi chế độ công khai, KHÔNG gọi LLM.
 *  - Mọi phản hồi có khối cuối `{"story": …}`: phiên bản, trang (với danh sách) và skill nên đọc (meta.ts, ADR 0018).
 */

import { ageOf, isChild, latestAdultYear } from "@/lib/tre-em";
import { PROVINCES } from "@/lib/birth-moment";
import { birthTimeIndex } from "@/lib/birth-validate";
import { getDB } from "@/lib/db/d1";
import { exportChart, exportPalace, exportPeriod, PERIOD_KINDS, BRANCHES, type LayerKey } from "@/lib/server/chart-export";
import { FRAMES, LAYERS, getLensFor, lensLine, lensOptions, setLensFor } from "@/lib/server/chart-lens-store";
import type { Frame, Layer } from "@/lib/interpretation/types";
import { TIME_BRANCHES, type PeriodKind } from "@/lib/iztro-service";
import { type Actor, createChartFor, currentVersion, listHiddenChartsFor, listVersions, sanitizeBirthInput, setChartHiddenFor, updateChartFor } from "@/lib/server/chart-store";
import { listAgentCharts, loadAgentChart, type AgentChart, type Principal } from "./access";
import type { CanXuongResult } from "@/lib/can-xuong";
import type { CanXuongReading } from "@/lib/can-xuong-interpretation";
import { CAN_XUONG_CA } from "@/lib/can-xuong-ca";
import { loadCanXuongReading } from "@/lib/server/can-xuong-db";
import { readableBy } from "@/lib/server/llm-cache-db";
import { DISCIPLINES, exportDiscipline } from "@/lib/server/bo-mon-export";
import type { Discipline } from "@/lib/server/bo-mon-db";
import { exportTimeline, TIMELINE_MAX_SPAN } from "@/lib/server/timeline-export";
import { KNOWLEDGE_KINDS, fold, lookupKnowledge, renderSearch, searchKnowledge, type KnowledgeKind, type SearchDoc } from "./knowledge-lookup";
import { skillOfKind, storyMeta, type Trace } from "./meta";
import { SCOPE_READ, SCOPE_WRITE } from "./oauth";
import { SKILL_IDS, renderSkill, renderSkillList, type SkillId } from "./skills";

export interface ToolContext {
  principal: Principal;
}

export interface ToolResult {
  content: { type: "text"; text: string }[];
  isError?: boolean;
}

const chartIdProp = {
  chart_id: { type: "string", description: "id lá số (lấy từ list_charts)." },
} as const;

const periodProps = {
  periodKind: {
    type: "string", enum: PERIOD_KINDS, default: "natal",
    description: "Giai đoạn: natal (Bản Mệnh), decadal (Đại Hạn), yearly (Lưu Niên), ageYearly (Tiểu Hạn).",
  },
  refYear: { type: "integer", minimum: 1900, maximum: 2200, description: "Năm tham chiếu (mặc định năm hiện tại). Bỏ qua khi periodKind=natal." },
  format: { type: "string", enum: ["markdown", "json"], default: "markdown", description: "Định dạng kết quả." },
} as const;

const birthProps = {
  name: { type: "string", maxLength: 100, description: "Tên hiển thị của lá số." },
  gender: { type: "string", enum: ["male", "female"] },
  calendar: { type: "string", enum: ["solar", "lunar"], description: "Ngày sinh theo dương lịch (solar) hay âm lịch (lunar)." },
  date: { type: "string", pattern: "^\\d{4}-\\d{1,2}-\\d{1,2}$", description: "Ngày sinh YYYY-M-D, năm 1900–2100." },
  timeIndex: {
    type: "integer", minimum: 0, maximum: 12,
    description: `Giờ sinh: ${TIME_BRANCHES.map((t) => `${t.idx} = ${t.label}`).join("; ")}.`,
  },
  isLeapMonth: { type: "boolean", description: "Tháng nhuận (chỉ khi calendar=lunar)." },
  birthPlace: { type: "string", maxLength: 120, description: "Nơi sinh (tuỳ chọn, chỉ để ghi nhớ)." },
  moment: {
    type: "object", additionalProperties: false, required: ["clock", "place"],
    description: "Giờ đồng hồ và nơi sinh, để Hoàng Đạo có cung Mọc và mười hai nhà. Không đổi lá số Tử Vi (vẫn theo timeIndex). Sinh ở Việt Nam: chỉ cần clock và place là tên tỉnh thành trước 2025. Sinh nơi khác: thêm lat, lon, offset. Hỏi người dùng, đừng đoán.",
    properties: {
      clock: { type: "string", pattern: "^([01]\\d|2[0-3]):[0-5]\\d$", description: "Giờ trên đồng hồ nơi sinh, HH:MM." },
      place: { type: "string", maxLength: 120, description: "Tỉnh thành ở Việt Nam (vd \"Hà Nội\") hoặc tên nơi sinh ở nước khác." },
      lat: { type: "number", minimum: -66, maximum: 66 },
      lon: { type: "number", minimum: -180, maximum: 180 },
      offset: { type: "number", minimum: -14, maximum: 14, description: "Lệch so với UTC lúc sinh, giờ (vd 9 với Tokyo)." },
    },
  },
  options: {
    type: "object", additionalProperties: false,
    description: "Tuỳ chọn an sao (bỏ trống = mặc định phái Việt).",
    properties: {
      yearDivide: { type: "string", enum: ["exact", "normal"], description: "Năm can chi đổi từ Lập Xuân (exact) hay mùng 1 Tết (normal)." },
      horoscopeDivide: { type: "string", enum: ["exact", "normal"], description: "Đại hạn/lưu niên đổi năm từ Lập Xuân hay mùng 1 Tết." },
      ageDivide: { type: "string", enum: ["normal", "birthday"], description: "Tiểu hạn đổi theo năm âm lịch hay sinh nhật." },
      dayDivide: { type: "string", enum: ["forward", "current"], description: "Giờ Tý muộn tính sang ngày sau (forward) hay vẫn ngày đó (current)." },
      fixLeap: { type: "boolean", description: "Tháng nhuận: nửa đầu tính tháng trước, nửa sau tính tháng sau." },
    },
  },
} as const;

const pageProps = (limit: number, max = 100) => ({
  limit: { type: "integer", minimum: 1, maximum: max, default: limit, description: "Số mục mỗi trang." },
  offset: { type: "integer", minimum: 0, default: 0, description: "Bỏ qua bao nhiêu mục đầu. Còn trang sau thì story.page.hasMore = true, gọi lại với story.page.nextOffset." },
});

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const;
const WRITE = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } as const;

export const TOOLS = [
  {
    name: "list_charts",
    title: "Danh sách lá số",
    description: "Các lá số trong tài khoản mà chủ cho agent thấy: id, tên, thông tin sinh, tuổi, child = true nếu dưới 16 tuổi, phiên bản hiện tại. Gọi đầu tiên để lấy chart_id. Có phân trang.",
    inputSchema: { type: "object", properties: pageProps(50), additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_chart",
    title: "Tổng quan lá số",
    description:
      "Toàn bộ dữ liệu cấu trúc của một lá số: thông tin sinh, khung lá số, 12 cung (mọi sao, độ sáng, ngũ hành, Hóa natal, tự hóa, 4 vòng, vòng Tràng Sinh + bốn bộ tam hợp ↔ nhóm cung, Tuần/Triệt, tuổi Đại hạn, cụm sao, trục, tam hợp, cách cục), khối Cung Thân (Thân cư cung nào, sao tại cung, văn xuôi Thân cư), Lai Nhân cung (cung có can trùng can năm sinh; cũng đánh dấu ở tiêu đề cung), bảy mục luận giải chung (bốn khía cạnh + Cung Thân, Mệnh – Tài – Quan, Mệnh – Tật Ách – Thân) và giai đoạn đang xem. Khung đọc: phản chiếu, không phải bói.",
    inputSchema: { type: "object", properties: { ...chartIdProp, ...periodProps }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_palace",
    title: "Một cung",
    description: "Chi tiết một cung kèm văn xuôi kiến thức (bản chất cung, mô tả sao, sao Tràng Sinh + bộ tam hợp, ý nghĩa phi hóa, cụm sao, cách cục). `branch` là chi (Tý…Hợi) hoặc tên cung theo giai đoạn (vd Tài Bạch). `layer` chọn tầng đọc (lens = theo cách luận của lá số).",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        branch: { type: "string", description: `Chi cung (${BRANCHES.join(", ")}) hoặc tên cung.` },
        ...periodProps,
        layer: {
          type: "string", enum: ["all", "lens", ...LAYERS], default: "all",
          description: "Tầng văn xuôi in ra (markdown): all = cả ba; lens = theo cách luận đã chọn của lá số (get_lens); hoặc truyenthong / tamly / tamlinh. JSON luôn đủ ba tầng.",
        },
      },
      required: ["chart_id", "branch"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_period",
    title: "Vận hạn",
    description: "Giai đoạn đang chọn của một lá số: tuổi (Đại hạn: khoảng tuổi; Lưu niên / Tiểu hạn: tuổi âm + Đại hạn đang chứa năm đó), can giai đoạn, Mệnh giai đoạn, phi hóa giai đoạn và nơi đáp, cung đổi tên, 9 sao lưu của năm, chỗ các lớp vận gặp nhau (Hóa của vận gặp Hóa Bản Mệnh / Đại hạn, sao lưu gặp sao cố định). Xem cả đời / nhiều năm một lượt: get_timeline.",
    inputSchema: { type: "object", properties: { ...chartIdProp, ...periodProps }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_timeline",
    title: "Dòng vận hạn",
    description:
      "Dòng thời gian vận hạn của một lá số: đủ 12 Đại hạn (khoảng tuổi, khoảng năm, cung, can, phi hóa Đại hạn, Đại hạn đang chạy) và từng năm trong khoảng from_year–to_year (can chi, tuổi âm, Đại hạn chứa năm đó, Mệnh + phi hóa Lưu niên, Mệnh Tiểu hạn). Mặc định: năm nay tới 9 năm sau. Không có lưu nguyệt / lưu nhật (cố ý). Mốc để đọc xu hướng, không phải lịch sự kiện.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        from_year: { type: "integer", minimum: 1900, maximum: 2200, description: "Năm đầu (mặc định năm nay)." },
        to_year: { type: "integer", minimum: 1900, maximum: 2200, description: `Năm cuối (mặc định from_year + 9; tối đa ${TIMELINE_MAX_SPAN} năm một lần).` },
        format: periodProps.format,
      },
      required: ["chart_id"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_can_xuong",
    title: "Cân xương",
    description:
      "Cân xương (Viên Thiên Cương) của một lá số: quy ngày giờ sinh ra âm lịch, trọng lượng năm / tháng / ngày / giờ, tổng lượng chỉ, bài ca cổ đủ bốn câu theo giới tính của lá số (nam / nữ, âm Hán-Việt kèm nghĩa), và luận giải đã duyệt (nhóm, chủ đề, quan sát, khi thuận, khi nghịch, gợi ý quan sát). Lăng kính dân gian, không phải kết luận số phận.",
    inputSchema: { type: "object", properties: { ...chartIdProp, format: periodProps.format }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "get_discipline",
    title: "Hoàng Đạo, Thần số học, Cao Ly",
    description:
      "Kết quả và phần đọc của một bộ môn khác cho cùng hồ sơ (JSON). hoangdao: mười hành tinh ở cung nào, mức chủ quản, vượng, tù, suy, nghịch hành, La Hầu (Nút Bắc), góc chiếu và hình ghép, và nếu chủ đã nhập giờ đồng hồ cùng nơi sinh thì cả cung Mọc, mười hai nhà. thanso: đường đời, sứ mệnh, linh hồn, nhân cách, trưởng thành, năm và tháng cá nhân, chu kỳ, bốn đỉnh cao, biểu đồ ngày sinh, chỉ số thiếu, nợ nghiệp, và Chu kỳ vận số (nineYearCycle: vòng, chặng, lời đọc năm nay, wave là đường sóng mười một năm). caoly: can năm sinh của nam gặp chi năm sinh của nữ, có câu cổ nguyên văn của từng cặp, cần partner_year là năm sinh ÂM LỊCH của người kia; không dùng cho người dưới 16 tuổi. Phần đọc có lời theo từng mảng đời sống (sự nghiệp, tài chính, tình cảm, gia đình, lúc căng thẳng). Hồ sơ trẻ em trả lời đọc riêng ở child. Lăng kính để tự quan sát, không phải lời đoán.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        discipline: { type: "string", enum: DISCIPLINES },
        partner_year: { type: "integer", minimum: 1900, maximum: 2100, description: "Năm sinh âm lịch của người kia (bắt buộc với caoly)." },
      },
      required: ["chart_id", "discipline"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_lens",
    title: "Cách luận của lá số",
    description:
      "Cách luận đang chọn của lá số (khung: nature = Bản chất / lesson = Bài học; tầng: truyenthong / tamly / tamlinh) và đủ 6 lựa chọn kèm nhãn + mô tả. Đọc lá số theo khung + tầng này để khớp cách chủ đang xem trên web; get_palace layer=lens lấy văn xuôi đúng tầng.",
    inputSchema: { type: "object", properties: chartIdProp, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "list_chart_history",
    title: "Lịch sử thay đổi",
    description: "Các phiên bản của một lá số (mới nhất trước): ai sửa (web / token / ứng dụng), lúc nào, thông tin sinh ở mỗi phiên bản. Có phân trang.",
    inputSchema: { type: "object", properties: { ...chartIdProp, ...pageProps(50) }, required: ["chart_id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "list_saved_readings",
    title: "Luận giải đã lưu",
    description: "Danh sách luận giải AI đã lưu của một lá số. Lọc được theo khung / tầng (truyền \"lens\" để lấy đúng cách luận đang chọn). Có phân trang.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        frame: { type: "string", enum: ["lens", ...FRAMES], description: "Chỉ bài thuộc khung này (lens = khung đang chọn)." },
        layer: { type: "string", enum: ["lens", ...LAYERS], description: "Chỉ bài thuộc tầng này (lens = tầng đang chọn)." },
        ...pageProps(50),
      },
      required: ["chart_id"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_saved_reading",
    title: "Đọc một luận giải đã lưu",
    description: "Nội dung một luận giải đã lưu theo `id` lấy từ list_saved_readings.",
    inputSchema: { type: "object", properties: { ...chartIdProp, id: { type: "string" } }, required: ["chart_id", "id"], additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "lookup_knowledge",
    title: "Tra cứu kiến thức",
    description: "Tra kho kiến thức: sao, cung, Tứ Hóa, độ sáng, chi, cách cục, trang_sinh (12 sao vòng Tràng Sinh hoặc bộ tam hợp: tra theo tên sao, id bộ như quan_tu_duong, hoặc tên bộ), than_cu (Thân cư 6 cung: Mệnh, Phúc Đức, Quan Lộc, Thiên Di, Tài Bạch, Phu Thê), lai_nhan (Lai Nhân cung, đủ 12 cung: tra theo tên cung), can_xuong (51 mức cân lượng từ 2 lượng 1 chỉ đến 7 lượng 1 chỉ: bài ca nam, bài ca nữ, luận giải; tra theo \"4 lượng 1 chỉ\" hoặc \"4.1\"), hoang_dao (hành tinh, 12 cung, 12 nhà, góc chiếu, và các mục ghép: \"Sao Kim\", \"Sao Kim ở nhà 7\", \"Mặt Trời ở Bọ Cạp\", \"Mặt Trời Bọ Cạp, Mặt Trăng Song Ngư\", \"Sao Kim và Sao Hỏa căng nhau\" (hoặc trùng nhau, nâng nhau)), than_so (\"Số 11\", \"Đường đời 7\", \"Sinh ngày 23\", \"Số ghép 25\", \"Đường đời 7, sứ mệnh 3\", \"Năm cá nhân 4, tháng cá nhân 5\"), cao_ly (năm lời cổ như \"Đạt Đạo\", \"Can Giáp\", \"Chi Tý\", \"Can Giáp gặp chi Tý\"). Bỏ trống `name` để liệt kê các mục.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: KNOWLEDGE_KINDS },
        name: { type: "string", maxLength: 80, description: "Tên cần tra (không phân biệt dấu/hoa thường). Bỏ trống = danh sách tên, có phân trang." },
        limit: { type: "integer", minimum: 1, maximum: 200, description: "Số mục mỗi trang. Mặc định 100 khi xem danh sách; khi tra tên là 20 nếu trùng đúng tên, 5 nếu gần đúng." },
        offset: pageProps(1).offset,
      },
      required: ["kind"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "search_knowledge",
    title: "Tìm toàn văn",
    description:
      "Tìm theo NỘI DUNG trong kho kiến thức (sao, cung, Tứ Hóa, độ sáng, chi, cách cục, Tràng Sinh, Thân cư, Lai Nhân cung, bài ca và luận giải Cân xương, Hoàng Đạo, Thần số học, Cao Ly) — không cần biết tên mục. Không phân biệt hoa thường; từ gõ có dấu so đúng dấu, không dấu so bỏ dấu; nhiều từ (mọi từ phải có), xếp hạng: khớp tên > nguyên cụm > rải rác; trả trích đoạn + cách đọc đủ (lookup_knowledge). Truyền chart_id để tìm thêm trong luận giải AI đã lưu của lá số đó. Vd: \"cô độc\", \"bạo phát bạo tàn\", \"tu tâm buông bỏ\".",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 1, maxLength: 120, description: "Từ / cụm từ cần tìm (có dấu hay không đều được)." },
        kinds: { type: "array", items: { type: "string", enum: KNOWLEDGE_KINDS }, description: "Chỉ tìm trong các loại này (bỏ trống = tất cả)." },
        chart_id: { type: "string", description: "Tuỳ chọn: tìm thêm trong luận giải đã lưu của lá số này." },
        ...pageProps(10, 30),
      },
      required: ["query"], additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_skill",
    title: "Hướng dẫn cách đọc",
    description:
      "Skill = bài hướng dẫn cách đọc từng phần: thứ tự gọi tool, cách ghép dữ kiện, điều không được nói. Đọc bài tương ứng TRƯỚC khi luận cho người dùng; mỗi phản hồi khác chỉ ra skill liên quan ở story.skills. Bỏ trống id để xem danh sách. Đã đọc rồi thì chỉ cần đọc lại khi version tăng.",
    inputSchema: { type: "object", properties: { id: { type: "string", enum: SKILL_IDS } }, additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "create_chart",
    title: "Tạo lá số",
    description: "Tạo lá số mới trong tài khoản (riêng tư). Cần quyền ghi. Hỏi lại người dùng nếu thiếu giờ sinh hoặc không rõ dương/âm lịch — đừng đoán.",
    inputSchema: { type: "object", properties: birthProps, required: ["name", "gender", "calendar", "date", "timeIndex"], additionalProperties: false },
    annotations: WRITE,
  },
  {
    name: "update_chart",
    title: "Sửa lá số",
    description:
      "Sửa thông tin sinh / tuỳ chọn an sao của một lá số. Chỉ gửi field cần đổi; field khác giữ nguyên. Cần quyền ghi. Mỗi lần sửa tạo phiên bản mới (khôi phục được) và xoá luận giải AI đã lưu của lá số, trừ khi chỉ đổi moment. Không đổi được chế độ công khai, không xoá được lá số.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        ...birthProps,
        expected_version: { type: "integer", minimum: 1, description: "Phiên bản bạn đã đọc (từ list_charts). Nếu lá số đã đổi, lệnh bị từ chối thay vì ghi đè." },
      },
      required: ["chart_id"], additionalProperties: false,
    },
    annotations: WRITE,
  },
  {
    name: "set_lens",
    title: "Chọn cách luận",
    description:
      "Đổi cách luận của lá số: khung (nature = Bản chất, lesson = Bài học) và / hoặc tầng (truyenthong = Truyền thống, tamly = Tâm lý, tamlinh = Tâm linh). Cần quyền ghi. Chỉ là tùy chọn đọc: không đổi dữ liệu lá số, không tạo phiên bản, không gọi LLM. Web của chủ lá số đổi theo (dùng chung chỗ lưu), nên hỏi người dùng trước khi đổi.",
    inputSchema: {
      type: "object",
      properties: {
        ...chartIdProp,
        frame: { type: "string", enum: FRAMES, description: "Khung luận." },
        layer: { type: "string", enum: LAYERS, description: "Tầng luận." },
      },
      required: ["chart_id"], additionalProperties: false,
    },
    annotations: { ...WRITE, idempotentHint: true },
  },
  {
    name: "list_hidden_charts",
    title: "Lá số đã ẩn",
    description:
      "Các lá số chủ đã ẩn (khỏi web và khỏi list_charts / get_*): id, tên, thông tin sinh, lúc ẩn. Lá số ẩn không đọc được cho đến khi unhide_chart. Chỉ gọi khi người dùng hỏi tới lá số đã ẩn. Có phân trang.",
    inputSchema: { type: "object", properties: pageProps(50), additionalProperties: false },
    annotations: READ_ONLY,
  },
  {
    name: "hide_chart",
    title: "Ẩn lá số",
    description:
      "Ẩn một lá số: biến mất khỏi web (danh sách, trang lá số, link công khai) và khỏi list_charts / get_*. Không xoá dữ liệu, lịch sử hay luận giải đã lưu; ghi một phiên bản. Mở lại bằng unhide_chart. Cần quyền ghi. Hỏi người dùng trước khi ẩn.",
    inputSchema: { type: "object", properties: { ...chartIdProp }, required: ["chart_id"], additionalProperties: false },
    annotations: { ...WRITE, idempotentHint: true },
  },
  {
    name: "unhide_chart",
    title: "Mở lại lá số",
    description:
      "Mở lại một lá số đã ẩn (chart_id lấy từ list_hidden_charts): hiện lại trên web và với agent. Ghi một phiên bản. Cần quyền ghi. Hỏi người dùng trước khi mở lại.",
    inputSchema: { type: "object", properties: { ...chartIdProp }, required: ["chart_id"], additionalProperties: false },
    annotations: { ...WRITE, idempotentHint: true },
  },
] as const;

type ToolName = (typeof TOOLS)[number]["name"];
const WRITE_TOOLS: ToolName[] = ["create_chart", "update_chart", "set_lens", "hide_chart", "unhide_chart"];

export class ToolArgError extends Error {}

function text(t: string): ToolResult {
  return { content: [{ type: "text", text: t }] };
}
function fail(t: string): ToolResult {
  return { content: [{ type: "text", text: t }], isError: true };
}

function periodArgs(a: Record<string, unknown>) {
  const kind = (a.periodKind ?? "natal") as PeriodKind;
  if (!PERIOD_KINDS.includes(kind)) throw new ToolArgError("periodKind không hợp lệ");
  const refYear = a.refYear === undefined ? new Date().getFullYear() : a.refYear;
  if (typeof refYear !== "number" || !Number.isInteger(refYear) || refYear < 1900 || refYear > 2200) throw new ToolArgError("refYear không hợp lệ");
  const format = a.format === undefined ? "markdown" : a.format;
  if (format !== "markdown" && format !== "json") throw new ToolArgError("format không hợp lệ");
  return { opts: { periodKind: kind, refYear }, format: format as "markdown" | "json" };
}

const pretty = (v: unknown) => JSON.stringify(v, null, 1);
const NOT_FOUND = "Không tìm thấy lá số này (hoặc chủ đã ẩn nó khỏi agent). Gọi list_charts để xem các chart_id hợp lệ.";

export function isToolName(n: string): boolean {
  return TOOLS.some((t) => t.name === n);
}

/** Tool mà principal được dùng (ẩn tool ghi khi không có scope ghi). */
export function toolsFor(principal: Principal) {
  const canWrite = principal.scopes.includes(SCOPE_WRITE);
  return TOOLS.filter((t) => canWrite || !WRITE_TOOLS.includes(t.name));
}

type RunContext = ToolContext & { trace: Trace };

function pageArgs(a: Record<string, unknown>, fallback: number, max = 100) {
  const { limit = fallback, offset = 0 } = a;
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > max) throw new ToolArgError(`limit không hợp lệ (1–${max})`);
  if (typeof offset !== "number" || !Number.isSafeInteger(offset) || offset < 0) throw new ToolArgError("offset phải là số nguyên từ 0");
  // shortcut: phân trang theo vị trí, dữ liệu đổi giữa hai lần gọi thì có thể lặp hoặc sót một mục; đổi sang khoá khi danh sách dài.
  return { limit, offset };
}

/** `rows` bắt đầu từ offset và được lấy dư một dòng (limit + 1): có dòng dư là còn trang sau, không cần đếm. */
function paged<T>(rows: T[], { limit, offset }: { limit: number; offset: number }, trace: Trace): T[] {
  const hasMore = rows.length > limit;
  trace.page = { offset, limit, hasMore, ...(hasMore && { nextOffset: offset + limit }) };
  return rows.slice(0, limit);
}

/** Sinh ở Việt Nam thì lấy toạ độ theo tên tỉnh thành, để agent không phải đoán. */
function resolveMoment(raw: unknown): unknown {
  if (typeof raw !== "object" || raw === null) throw new ToolArgError("moment phải là object");
  const m = raw as Record<string, unknown>;
  if (m.lat !== undefined && m.lon !== undefined && m.offset !== undefined) return m;
  const plain = (s: string) => fold(s).replace(/^(tp\.?|thanh pho|tinh)\s+/, "");
  const home = typeof m.place === "string" ? PROVINCES.find(([n]) => plain(n) === plain(m.place as string)) : undefined;
  if (!home) throw new ToolArgError("Không có tỉnh thành này. Sinh ở Việt Nam: dùng tên tỉnh thành trước 2025 (vd Hà Nội). Sinh nơi khác: gửi đủ lat, lon và offset.");
  return { clock: m.clock, place: home[0], lat: home[1], lon: home[2] };
}

async function requireChart(ctx: RunContext, args: Record<string, unknown>): Promise<AgentChart> {
  if (typeof args.chart_id !== "string" || !args.chart_id) throw new ToolArgError("Thiếu chart_id. Gọi list_charts để lấy.");
  const c = await loadAgentChart(ctx.principal.userId, args.chart_id);
  if (!c) throw new ToolArgError(NOT_FOUND);
  ctx.trace.chart = { id: c.chart.id, version: c.version };
  ctx.trace.child = isChild(c.chart.input);
  return c;
}

function birthSummary(c: AgentChart) {
  const i = c.chart.input;
  return {
    id: c.chart.id,
    name: c.chart.name,
    version: c.version,
    age: ageOf(i),
    ...(isChild(i) ? { child: true } : {}),
    gender: i.gender,
    calendar: i.calendar,
    date: i.date,
    timeIndex: i.timeIndex,
    time: TIME_BRANCHES[i.timeIndex]?.label,
    ...(i.isLeapMonth ? { isLeapMonth: true } : {}),
    ...(i.birthPlace ? { birthPlace: i.birthPlace } : {}),
    ...(i.moment ? { moment: i.moment } : {}),
    ...(i.moment && birthTimeIndex(i.moment.clock) !== i.timeIndex ? { momentNote: "Giờ đồng hồ thuộc khung giờ khác với timeIndex: Tử Vi theo timeIndex, Hoàng Đạo theo giờ đồng hồ. Hỏi người dùng xem bên nào đúng." } : {}),
    ...(i.options && Object.keys(i.options).length ? { options: i.options } : {}),
    isPublic: c.chart.is_public,
    updatedAt: c.chart.updated_at,
  };
}

function canXuongMarkdown(
  name: string,
  r: CanXuongResult,
  band: string | undefined,
  ca: string | undefined,
  poem: CanXuongReading["poem"],
  it: CanXuongReading["interpretation"],
): string {
  const l = r.lunar;
  const md = [
    `# ${name} — Cân xương`,
    "",
    "> Lăng kính dân gian (Viên Thiên Cương), không phải kết luận số phận.",
    "",
    `- Âm lịch: ngày ${l.day} tháng ${l.month}${l.isLeapMonth ? " nhuận" : ""} năm ${l.yearLabel} (${l.year}), giờ ${l.hourBranch}`,
    ...r.parts.map((p) => `- ${p.label}: ${p.value} = ${p.weight}`),
    `- **Tổng: ${r.totalWeight}**${it?.band_label_vi ?? band ? ` · nhóm: ${it?.band_label_vi ?? band}` : ""}`,
  ];
  if (poem) {
    md.push(
      "", `## Bài ca (${poem.gender === "female" ? "nữ" : "nam"})`, "",
      ...poem.lines_han_viet.map((line, i) => `> ${line}${i < 3 ? "  " : ""}`), "",
      "Nghĩa:", "", ...poem.lines_vi.map((line) => `- ${line}`),
      ...(poem.variant_note ? ["", `Dị bản: ${poem.variant_note}`] : []),
    );
  } else if (ca) md.push("", "## Bài ca", "", `> ${ca}`);
  if (it) {
    md.push(
      "", "## Luận giải", "",
      ...(it.themes.length ? [`- Chủ đề: ${it.themes.join(", ")}`, ""] : []),
      it.observation_text, "",
      `**Khi thuận.** ${it.light_side}`, "",
      `**Khi nghịch.** ${it.shadow_side}`, "",
      `**Gợi ý quan sát.** ${it.observation_hint}`,
    );
  } else {
    md.push("", "## Tóm tắt", "", r.summary);
  }
  // Ghi chú an toàn của luận giải trùng ý lưu ý cuối của phép tính ("không phải kết luận số phận") → chỉ thêm khi chưa có.
  const saysNotFate = r.caveats.some((c) => /không phải kết luận/i.test(c));
  md.push("", "## Lưu ý", "", ...r.caveats.map((c) => `- ${c}`), ...(it?.safety_note && !saysNotFate ? [`- ${it.safety_note}`] : []));
  return md.join("\n");
}

const BIRTH_KEYS = ["name", "gender", "calendar", "date", "timeIndex", "isLeapMonth", "birthPlace", "moment", "options"] as const;

export async function callTool(name: string, args: Record<string, unknown>, ctx: ToolContext): Promise<ToolResult> {
  const trace: Trace = {};
  const r = await runTool(name, args, { ...ctx, trace });
  // Khối riêng: khối đầu vẫn là JSON / markdown nguyên vẹn như trước.
  return { ...r, content: [...r.content, { type: "text", text: JSON.stringify({ story: await storyMeta(name, args, trace) }) }] };
}

async function runTool(name: string, args: Record<string, unknown>, ctx: RunContext): Promise<ToolResult> {
  const { principal, trace } = ctx;
  if (!principal.scopes.includes(SCOPE_READ)) return fail("Token không có quyền đọc.");
  if (WRITE_TOOLS.includes(name as ToolName) && !principal.scopes.includes(SCOPE_WRITE)) {
    return fail("Kết nối này chỉ có quyền đọc. Chủ tài khoản cần cấp lại quyền tạo/sửa lá số.");
  }
  const actor: Actor = { kind: principal.kind, name: principal.actorName };
  try {
    switch (name) {
      case "list_charts": {
        const p = pageArgs(args, 50);
        const charts = paged(await listAgentCharts(principal.userId, { limit: p.limit + 1, offset: p.offset }), p, trace);
        if (!charts.length && !p.offset) return text("Tài khoản chưa có lá số nào mà agent được thấy.");
        return text(pretty(charts.map(birthSummary)));
      }
      case "get_chart": {
        const { opts, format } = periodArgs(args);
        const c = await requireChart(ctx, args);
        const r = await exportChart(c.chart, { ...opts, level: "overview" });
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_palace": {
        const { opts, format } = periodArgs(args);
        if (typeof args.branch !== "string" || !args.branch.trim() || args.branch.length > 40) throw new ToolArgError("Thiếu branch");
        const c = await requireChart(ctx, args);
        const layerArg = args.layer === undefined ? "all" : args.layer;
        if (layerArg !== "all" && layerArg !== "lens" && !LAYERS.includes(layerArg as Layer)) throw new ToolArgError("layer không hợp lệ");
        let layers: LayerKey[] = ["truyenthong", "tamly", "tamlinh"];
        let lensHead = "";
        if (layerArg === "lens") {
          const lens = await getLensFor(principal.userId, c.chart.id);
          layers = [lens.layer];
          const opt = (await lensOptions()).find((o) => o.frame === lens.frame && o.layer === lens.layer);
          lensHead = `> Cách luận${lens.saved ? "" : " (mặc định, chưa chọn)"}: ${lensLine(opt, lens)}.${opt?.layerDescription ? ` ${opt.layerDescription}` : ""}\n\n`;
        } else if (layerArg !== "all") layers = [layerArg as LayerKey];
        const r = await exportPalace(c.chart, args.branch, opts, layers);
        if (!r) return fail(`Không có cung "${args.branch}". Dùng chi (${BRANCHES.join(", ")}) hoặc tên cung.`);
        return text(format === "json" ? pretty(r.json) : lensHead + r.markdown);
      }
      case "get_period": {
        const { opts, format } = periodArgs(args);
        const c = await requireChart(ctx, args);
        const r = await exportPeriod(c.chart, opts);
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_timeline": {
        const { format } = periodArgs({ format: args.format });
        const thisYear = new Date().getFullYear();
        const from = args.from_year === undefined ? thisYear : args.from_year;
        if (typeof from !== "number" || !Number.isInteger(from) || from < 1900 || from > 2200) throw new ToolArgError("from_year không hợp lệ");
        const to = args.to_year === undefined ? Math.min(from + 9, 2200) : args.to_year;
        if (typeof to !== "number" || !Number.isInteger(to) || to < from || to > 2200) throw new ToolArgError("to_year không hợp lệ (phải ≥ from_year)");
        if (to - from + 1 > TIMELINE_MAX_SPAN) throw new ToolArgError(`Tối đa ${TIMELINE_MAX_SPAN} năm một lần.`);
        const c = await requireChart(ctx, args);
        const r = exportTimeline(c.chart, { fromYear: from, toYear: to, thisYear });
        return text(format === "json" ? pretty(r.json) : r.markdown);
      }
      case "get_can_xuong": {
        const { format } = periodArgs({ format: args.format });
        const c = await requireChart(ctx, args);
        const { result, poem, interpretation } = await loadCanXuongReading(c.chart.input);
        if (trace.child) {
          const { summary: _, ...facts } = result;
          return text(pretty({ result: facts, note: "Hồ sơ của trẻ dưới 16 tuổi: chỉ có cân lượng. Bài ca và lời đọc viết cho người lớn nên không được đưa ra." }));
        }
        const row = CAN_XUONG_CA[result.totalChi];
        const ca = c.chart.input.gender === "female" ? row?.caNu : row?.ca;
        if (format === "json") return text(pretty({ result, ca: row ? { weight: row.weight, band: row.band, ca } : null, poem, interpretation }));
        return text(canXuongMarkdown(c.chart.name, result, row?.band, ca, poem, interpretation));
      }
      case "get_discipline": {
        const discipline = args.discipline as Discipline;
        if (!DISCIPLINES.includes(discipline)) throw new ToolArgError("discipline không hợp lệ");
        const year = args.partner_year;
        if (year !== undefined && (typeof year !== "number" || !Number.isInteger(year) || year < 1900 || year > 2100)) throw new ToolArgError("partner_year phải là năm từ 1900 đến 2100");
        if (discipline === "caoly" && year === undefined) throw new ToolArgError("caoly cần partner_year: năm sinh âm lịch của người kia");
        const c = await requireChart(ctx, args);
        if (discipline === "caoly" && (isChild(c.chart.input) || (year as number) > latestAdultYear())) throw new ToolArgError("Cao Ly Đầu Hình nói chuyện vợ chồng nên không ghép với người dưới 16 tuổi. Với hồ sơ trẻ em, dùng hoangdao hoặc thanso và đọc theo skill tre-em.");
        return text(pretty(await exportDiscipline(c.chart.input, c.chart.name, discipline, year as number | undefined)));
      }
      case "list_chart_history": {
        const c = await requireChart(ctx, args);
        const p = pageArgs(args, 50);
        const versions = paged((await listVersions(principal.userId, c.chart.id, p.limit + 1, p.offset)) ?? [], p, trace);
        return text(pretty(versions.map((v) => ({
          version: v.version, action: v.action, at: v.createdAt,
          by: v.actorKind === "web" ? "web" : `${v.actorKind}:${v.actorName ?? ""}`,
          ...(v.restoredFrom ? { restoredFrom: v.restoredFrom } : {}),
          name: v.name, input: v.input,
        }))));
      }
      case "list_saved_readings": {
        const c = await requireChart(ctx, args);
        const p = pageArgs(args, 50);
        if (args.frame !== undefined && args.frame !== "lens" && !FRAMES.includes(args.frame as Frame)) throw new ToolArgError("frame không hợp lệ");
        if (args.layer !== undefined && args.layer !== "lens" && !LAYERS.includes(args.layer as Layer)) throw new ToolArgError("layer không hợp lệ");
        const lens = args.frame === "lens" || args.layer === "lens" ? await getLensFor(principal.userId, c.chart.id) : null;
        const frame = args.frame === "lens" ? lens!.frame : (args.frame as string | undefined);
        const layer = args.layer === "lens" ? lens!.layer : (args.layer as string | undefined);
        const { results } = await getDB()
          .prepare(
            `select cache_key, scope, layer, frame, branch, domain, period_key, prompt_version, created_at, length(text) as chars
               from llm_cache where chart_id = ?1 and ${readableBy(!!trace.child)} and (?2 is null or frame = ?2) and (?3 is null or layer = ?3)
              order by created_at desc, cache_key limit ?4 offset ?5`,
          )
          .bind(c.chart.id, frame ?? null, layer ?? null, p.limit + 1, p.offset)
          .all<Record<string, unknown>>();
        return text(pretty(paged(results, p, trace).map(({ cache_key, ...rest }) => ({ id: cache_key, ...rest }))));
      }
      case "get_lens": {
        const c = await requireChart(ctx, args);
        const lens = await getLensFor(principal.userId, c.chart.id);
        const options = await lensOptions();
        const cur = options.find((o) => o.frame === lens.frame && o.layer === lens.layer);
        return text(pretty({
          current: { frame: lens.frame, layer: lens.layer, saved: lens.saved, updatedAt: lens.updatedAt, label: lensLine(cur, lens) },
          options: options.map((o) => ({ ...o, current: o.frame === lens.frame && o.layer === lens.layer })),
        }));
      }
      case "set_lens": {
        const c = await requireChart(ctx, args);
        if (args.frame === undefined && args.layer === undefined) throw new ToolArgError("Truyền frame và / hoặc layer.");
        if (args.frame !== undefined && !FRAMES.includes(args.frame as Frame)) throw new ToolArgError(`frame phải là ${FRAMES.join(" / ")}`);
        if (args.layer !== undefined && !LAYERS.includes(args.layer as Layer)) throw new ToolArgError(`layer phải là ${LAYERS.join(" / ")}`);
        const before = await getLensFor(principal.userId, c.chart.id);
        const next = { frame: (args.frame as Frame | undefined) ?? before.frame, layer: (args.layer as Layer | undefined) ?? before.layer };
        if (!(await setLensFor(principal.userId, c.chart.id, next.frame, next.layer))) return fail("Không lưu được cách luận cho lá số này.");
        const opt = (await lensOptions()).find((o) => o.frame === next.frame && o.layer === next.layer);
        return text(`Đã chọn cách luận: ${lensLine(opt, next)} (trước: ${before.frame} / ${before.layer}${before.saved ? "" : ", mặc định"}). Web của chủ lá số dùng cách luận này từ lần mở sau.${opt?.layerDescription ? `\n${opt.layerDescription}` : ""}`);
      }
      case "get_saved_reading": {
        if (typeof args.id !== "string" || !args.id || args.id.length > 300) throw new ToolArgError("Thiếu id");
        const c = await requireChart(ctx, args);
        const row = await getDB()
          .prepare(`select scope, layer, frame, branch, domain, period_key, prompt_version, created_at, text from llm_cache where cache_key = ?1 and chart_id = ?2 and ${readableBy(!!trace.child)}`)
          .bind(args.id, c.chart.id)
          .first<Record<string, unknown>>();
        if (!row) return fail("Không tìm thấy luận giải này.");
        const { text: body, ...meta } = row;
        return text(`${pretty(meta)}\n\n${String(body)}`);
      }
      case "lookup_knowledge": {
        const kind = args.kind as KnowledgeKind;
        if (!KNOWLEDGE_KINDS.includes(kind)) throw new ToolArgError("kind không hợp lệ");
        const n = args.name === undefined ? "" : args.name;
        if (typeof n !== "string" || n.length > 80) throw new ToolArgError("name không hợp lệ");
        return text(await lookupKnowledge(kind, n, (rows, fallback) => {
          const p = pageArgs(args, fallback, 200);
          return paged(rows.slice(p.offset, p.offset + p.limit + 1), p, trace);
        }));
      }
      case "get_skill": {
        if (args.id === undefined) return text(renderSkillList());
        if (!SKILL_IDS.includes(args.id as SkillId)) throw new ToolArgError(`id phải là ${SKILL_IDS.join(" / ")}`);
        trace.skills = [args.id as SkillId];
        return text(renderSkill(args.id as SkillId));
      }
      case "search_knowledge": {
        const q = args.query;
        if (typeof q !== "string" || !q.trim() || q.length > 120) throw new ToolArgError("Thiếu query (tối đa 120 ký tự).");
        const kinds = args.kinds === undefined ? [...KNOWLEDGE_KINDS] : args.kinds;
        if (!Array.isArray(kinds) || !kinds.every((k) => KNOWLEDGE_KINDS.includes(k as KnowledgeKind))) throw new ToolArgError("kinds không hợp lệ");
        const p = pageArgs(args, 10, 30);
        const docs: SearchDoc[] = [];
        let note = `kho kiến thức${args.kinds === undefined ? "" : `: ${kinds.join(", ")}`}`;
        if (args.chart_id !== undefined) {
          const c = await requireChart(ctx, args);
          const { results } = await getDB()
            .prepare(`select cache_key, scope, layer, branch, domain, period_key, text from llm_cache where chart_id = ?1 and ${readableBy(!!trace.child)} order by created_at desc limit 300`)
            .bind(c.chart.id)
            .all<Record<string, string | null>>();
          for (const r of results) {
            const where = [r.scope, r.branch, r.domain, r.period_key, r.layer].filter(Boolean).join(" · ");
            docs.push({ kind: "luận giải đã lưu", title: `${c.chart.name} — ${where}`, ref: `get_saved_reading chart_id=${c.chart.id} id="${r.cache_key}"`, keys: [], fields: { "Nội dung": String(r.text ?? "") } });
          }
          note += ` + ${results.length} luận giải đã lưu của ${c.chart.name}`;
        }
        const hits = await searchKnowledge(q, { kinds: kinds as KnowledgeKind[], extra: docs, limit: p.offset + p.limit + 1 });
        const shown = paged(hits.slice(p.offset), p, trace);
        if (shown.length) trace.skills = [...new Set(shown.map((h) => skillOfKind(h.kind)))];
        return text(renderSearch(q.trim(), shown, note, p.offset));
      }
      case "create_chart": {
        const s = sanitizeBirthInput(args.moment === undefined ? args : { ...args, moment: resolveMoment(args.moment) });
        if (!s.ok) throw new ToolArgError(s.error);
        const r = await createChartFor(principal.userId, s.input, actor);
        if ("error" in r) return fail(r.error);
        const c = await loadAgentChart(principal.userId, r.id);
        trace.chart = { id: r.id, version: c?.version ?? 1 };
        trace.child = isChild(s.input);
        return text(`Đã tạo lá số (riêng tư, phiên bản 1).\n${pretty(c ? birthSummary(c) : { id: r.id })}`);
      }
      case "update_chart": {
        const c = await requireChart(ctx, args);
        const changed = BIRTH_KEYS.filter((k) => args[k] !== undefined);
        if (!changed.length) throw new ToolArgError("Không có field nào để sửa.");
        const merged: Record<string, unknown> = { ...c.chart.input, name: c.chart.name };
        for (const k of changed) merged[k] = k === "moment" ? resolveMoment(args[k]) : args[k];
        if (args.options !== undefined && args.options !== null && typeof args.options === "object") {
          merged.options = { ...(c.chart.input.options ?? {}), ...(args.options as object) };
        }
        const s = sanitizeBirthInput(merged);
        if (!s.ok) throw new ToolArgError(s.error);
        const expected = args.expected_version;
        if (expected !== undefined && (typeof expected !== "number" || !Number.isInteger(expected))) throw new ToolArgError("expected_version phải là số nguyên");
        const r = await updateChartFor(principal.userId, c.chart.id, s.input, actor, { expectedVersion: expected as number | undefined, keepReadings: changed.every((k) => k === "moment") });
        if ("error" in r) return fail(r.error);
        trace.chart = { id: c.chart.id, version: r.version };
        trace.child = isChild(s.input);
        const after = await loadAgentChart(principal.userId, c.chart.id);
        return text(`Đã sửa ${changed.join(", ")} → phiên bản ${r.version}. Chủ có thể khôi phục bản trước ở trang Kết nối của lá số.\n${pretty(after ? birthSummary(after) : { id: c.chart.id })}`);
      }
      case "list_hidden_charts": {
        const p = pageArgs(args, 50);
        const hidden = paged(await listHiddenChartsFor(principal.userId, { agentOnly: true, limit: p.limit + 1, offset: p.offset }), p, trace);
        if (!hidden.length && !p.offset) return text("Không có lá số nào đang ẩn.");
        return text(pretty(hidden.map((h) => ({
          id: h.id, name: h.name, version: h.version, hiddenAt: h.hiddenAt,
          gender: h.input.gender, calendar: h.input.calendar, date: h.input.date, timeIndex: h.input.timeIndex,
        }))));
      }
      case "hide_chart": {
        const c = await requireChart(ctx, args);
        const r = await setChartHiddenFor(principal.userId, c.chart.id, true, actor, { agentOnly: true });
        if ("error" in r) return fail(NOT_FOUND);
        trace.chart = { id: c.chart.id, version: await currentVersion(c.chart.id) };
        return text(`Đã ẩn lá số "${c.chart.name}" (${c.chart.id}). Lá số không còn hiện trên web và trong list_charts; dữ liệu và lịch sử giữ nguyên. Mở lại bằng unhide_chart.`);
      }
      case "unhide_chart": {
        if (typeof args.chart_id !== "string" || !args.chart_id) throw new ToolArgError("Thiếu chart_id. Gọi list_hidden_charts để lấy.");
        const r = await setChartHiddenFor(principal.userId, args.chart_id, false, actor, { agentOnly: true });
        if ("error" in r) return fail("Không tìm thấy lá số này. Gọi list_hidden_charts để xem các lá số đang ẩn.");
        const c = await loadAgentChart(principal.userId, args.chart_id);
        if (c) trace.chart = { id: c.chart.id, version: c.version };
        return text(`${r.changed ? "Đã mở lại" : "Lá số đang hiện sẵn, không cần mở lại"}: ${pretty(c ? birthSummary(c) : { id: args.chart_id })}`);
      }
      default:
        return fail("Tool không tồn tại");
    }
  } catch (e) {
    if (e instanceof ToolArgError) return fail(e.message);
    console.error("[mcp] tool failed", name, e);
    return fail("Không xử lý được yêu cầu. Thử lại sau.");
  }
}
