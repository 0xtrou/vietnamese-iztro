import { describe, expect, it } from "vitest";
import { pathWithQuery, safeNextPath, signInHref } from "@/lib/auth/next-path";

describe("safeNextPath", () => {
  it("chỉ nhận path nội bộ", () => {
    expect(safeNextPath("/dashboard/chart/abc/overview?periodKind=natal")).toBe("/dashboard/chart/abc/overview?periodKind=natal");
    for (const bad of [null, undefined, "", "https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)"]) {
      expect(safeNextPath(bad)).toBe("/dashboard");
    }
  });
  it("signInHref + pathWithQuery", () => {
    expect(signInHref(pathWithQuery("/dashboard/chart/x/overview", { periodKind: "natal", refYear: "2026" }))).toBe(
      "/auth/signin?next=%2Fdashboard%2Fchart%2Fx%2Foverview%3FperiodKind%3Dnatal%26refYear%3D2026",
    );
  });
});
