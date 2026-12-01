import { describe, expect, it } from "vitest";
import { CAN_XUONG_APPROVED_INTERPRETATIONS } from "../scripts/can-xuong-approved";
import { EXPECTED_CAN_XUONG_ROW_COUNT, validateCanXuongRows } from "../scripts/can-xuong-validate";

const publicKeys = new Set([
  "total_chi",
  "weight_label_vi",
  "weight_label_zh",
  "liang_decimal",
  "band",
  "band_label_vi",
  "themes",
  "observation_text",
  "light_side",
  "shadow_side",
  "observation_hint",
  "safety_note",
  "table_version",
  "content_version",
]);

describe("Can Xuong seed content", () => {
  it("covers every reachable total from 21 to 71", () => {
    expect(CAN_XUONG_APPROVED_INTERPRETATIONS).toHaveLength(EXPECTED_CAN_XUONG_ROW_COUNT);
    expect(CAN_XUONG_APPROVED_INTERPRETATIONS[0].total_chi).toBe(21);
    expect(CAN_XUONG_APPROVED_INTERPRETATIONS.at(-1)?.total_chi).toBe(71);
    expect(validateCanXuongRows(CAN_XUONG_APPROVED_INTERPRETATIONS)).toEqual([]);
  });

  it("keeps the 5 lượng 5 chỉ canonical row aligned with the voice guide", () => {
    const row = CAN_XUONG_APPROVED_INTERPRETATIONS.find((item) => item.total_chi === 55);
    expect(row).toBeDefined();
    expect(row?.weight_label_vi).toBe("5 lượng 5 chỉ");
    expect(row?.traditional_motif).toContain("Rong ngựa vung roi tranh danh lợi");
    expect(row?.observation_text).toContain("chí tiến thủ");
    expect(row?.observation_hint).toContain("sự công nhận");
  });

  it("documents that the public projection excludes raw source fields", () => {
    const row = CAN_XUONG_APPROVED_INTERPRETATIONS[0];
    const publicProjection = Object.fromEntries(Object.entries(row).filter(([key]) => publicKeys.has(key)));

    expect(publicProjection).not.toHaveProperty("traditional_motif");
    expect(publicProjection).not.toHaveProperty("source_summary");
    expect(publicProjection).not.toHaveProperty("citations");
    expect(publicProjection).toHaveProperty("observation_text");
    expect(publicProjection).toHaveProperty("safety_note");
  });
});
