/**
 * Chart frame — birth info + chart center info (Mệnh nạp âm, Cục, Thân vị, Mệnh/Thân chủ).
 * 2-column key/value tables.
 */
import type { BirthInput } from "@/lib/iztro-service";
import { TIME_BRANCHES } from "@/lib/iztro-service";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import type { PdfContent, PdfTableCell } from "../types";
import { PALETTE } from "../styles";

const KV_LAYOUT = {
  hLineColor: () => PALETTE.ruleSoft,
  vLineColor: () => PALETTE.ruleSoft,
  hLineWidth: () => 0.5,
  vLineWidth: () => 0.5,
  paddingTop: () => 4,
  paddingBottom: () => 4,
  paddingLeft: () => 6,
  paddingRight: () => 6,
};

function kvRow(key: string, value: string | PdfContent[]): PdfTableCell[] {
  const valueCell: PdfTableCell =
    typeof value === "string"
      ? { text: value, style: "kvValue" }
      : { stack: value, style: "kvValue" };
  return [{ text: key, style: "kvKey" }, valueCell];
}

export function buildChartFrame(
  input: BirthInput,
  center: ChartCenterInfo | null,
): PdfContent[] {
  const timeLabel = TIME_BRANCHES[input.timeIndex]?.label ?? "";
  const calLabel = input.calendar === "solar" ? "DL" : "AL";
  const genderLabel = input.gender === "male" ? "Nam" : "Nữ";

  const birthRows: PdfTableCell[][] = [
    kvRow("Họ tên", input.name),
    kvRow("Ngày sinh", `${calLabel} ${input.date}`),
    kvRow("Giờ sinh", timeLabel),
    kvRow("Giới tính", genderLabel),
  ];
  if (input.birthPlace) {
    birthRows.push(kvRow("Nơi sinh", input.birthPlace));
  }

  const out: PdfContent[] = [
    { text: "Khung lá số", style: "h1", pageBreak: "before" },
    {
      table: { widths: ["auto", "*"], body: birthRows },
      layout: KV_LAYOUT,
      margin: [0, 0, 0, 14],
    },
  ];

  if (center) {
    const thanValue = center.thanCuMenh
      ? "Cư Mệnh — bản thể và hành trình đồng quy"
      : `Cư cung ${center.thanPalaceName ?? "?"} (chi ${center.bodyBranch}) — bản thể và hành trình tách hai vùng`;
    const centerRows: PdfTableCell[][] = [
      kvRow("Năm Hoa Giáp", center.hoaGiapYear),
      kvRow(
        "Âm Dương Giới Tính",
        `${center.amDuongGioiTinh} — ${center.amDuongNghichLy ? "Nghịch lý" : "Thuận lý"}`,
      ),
      kvRow("Mệnh nạp âm", `${center.menhNapAm} (hành ${center.menhNapAmElement})`),
      kvRow("Cục", center.cuc),
      kvRow("Quan hệ Mệnh-Cục", center.menhCucRelation),
      kvRow("Vị trí Thân", thanValue),
      kvRow("Mệnh chủ", `${center.menhChu} — định khí gốc của linh hồn`),
      kvRow("Thân chủ", `${center.thanChu} — định khí của thân`),
    ];
    out.push(
      { text: "Cốt khung", style: "h2" },
      {
        table: { widths: ["auto", "*"], body: centerRows },
        layout: KV_LAYOUT,
        margin: [0, 0, 0, 12],
      },
    );
  } else {
    out.push({
      text: "Không tính được khung trung tâm — kiểm tra lại dữ liệu sinh.",
      style: "mutedItalic",
    });
  }

  return out;
}
