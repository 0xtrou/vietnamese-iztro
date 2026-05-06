/**
 * Cover page — title block + birth meta + footer tagline.
 * Caller is expected to add `pageBreak: "after"` on the last node, or this
 * builder applies it itself (see end of array).
 */
import type { BirthInput } from "@/lib/iztro-service";
import { TIME_BRANCHES } from "@/lib/iztro-service";
import type { ChartCenterInfo } from "@/lib/chart-center-info";
import type { PdfContent } from "../types";

export function buildCoverPage(
  input: BirthInput,
  center: ChartCenterInfo | null,
): PdfContent[] {
  const timeLabel = TIME_BRANCHES[input.timeIndex]?.label ?? "";
  const calLabel = input.calendar === "solar" ? "Dương lịch" : "Âm lịch";
  const genderLabel = input.gender === "male" ? "Nam" : "Nữ";

  const metaRows: PdfContent[] = [
    { text: `${calLabel}: ${input.date}`, style: "kvValue", margin: [0, 0, 0, 4] },
    { text: `Giờ sinh: ${timeLabel}`, style: "kvValue", margin: [0, 0, 0, 4] },
    { text: `Giới tính: ${genderLabel}`, style: "kvValue", margin: [0, 0, 0, 4] },
  ];
  if (input.birthPlace) {
    metaRows.push({
      text: `Nơi sinh: ${input.birthPlace}`,
      style: "kvValue",
      margin: [0, 0, 0, 4],
    });
  }

  const centerRows: PdfContent[] = [];
  if (center) {
    centerRows.push(
      { text: " ", margin: [0, 12, 0, 0] },
      {
        text: `Năm Hoa Giáp: ${center.hoaGiapYear}`,
        style: "kvValue",
        margin: [0, 0, 0, 4],
      },
      {
        text: `${center.amDuongGioiTinh}${center.amDuongNghichLy ? " (Nghịch)" : " (Thuận)"}`,
        style: "kvValue",
        margin: [0, 0, 0, 4],
      },
      {
        text: `Mệnh nạp âm: ${center.menhNapAm} (${center.menhNapAmElement})`,
        style: "kvValue",
        margin: [0, 0, 0, 4],
      },
      {
        text: `Cục: ${center.cuc} · ${center.menhCucRelation}`,
        style: "kvValue",
        margin: [0, 0, 0, 4],
      },
    );
  }

  return [
    // Vertical spacer — push title down for visual breathing room.
    { text: " ", margin: [0, 80, 0, 0] },
    {
      text: input.name,
      alignment: "center",
      style: "h1",
      fontSize: 28,
      margin: [0, 0, 0, 6],
    },
    {
      text: "Lá số Tử Vi Đẩu Số",
      alignment: "center",
      style: "h2",
      margin: [0, 0, 0, 4],
    },
    {
      text: "Báo cáo phản chiếu — không phải bói",
      alignment: "center",
      style: "mutedItalic",
      margin: [0, 0, 0, 32],
    },
    {
      stack: [...metaRows, ...centerRows],
      alignment: "center",
      margin: [0, 0, 0, 0],
    },
    {
      text: "iztro.solo.engineer · Báo cáo phản chiếu, không phải bói",
      alignment: "center",
      style: "footer",
      margin: [0, 80, 0, 0],
      pageBreak: "after",
    },
  ];
}
