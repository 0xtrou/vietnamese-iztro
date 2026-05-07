import { describe, expect, it } from "vitest";
import { auditItems, extractCopyItemsFromPublicFile, extractCopyItemsFromTs, type CopyItem } from "../scripts/copy-audit";

function reportFor(items: CopyItem[], fileText = "") {
  const fileTexts = new Map<string, string>();
  for (const item of items) fileTexts.set(item.file, fileText);
  return auditItems(items, fileTexts);
}

describe("copy audit extraction", () => {
  it("extracts visible TSX text and user-facing attributes", () => {
    const source = `
      export function Demo() {
        const status = "loading";
        return <section>
          <button aria-label="Xuất PDF" title="PDF preview" className="btn-primary">
            Bấm vào một cung để mở luận giải.
          </button>
          <input placeholder="Họ và tên" data-testid="name-input" />
        </section>;
      }
    `;

    const items = extractCopyItemsFromTs("/repo/src/components/Demo.tsx", source);
    expect(items.map((item) => item.text)).toEqual(expect.arrayContaining([
      "Xuất PDF",
      "PDF preview",
      "Bấm vào một cung để mở luận giải.",
      "Họ và tên",
    ]));
    expect(items.map((item) => item.text)).not.toContain("loading");
    expect(items.map((item) => item.text)).not.toContain("btn-primary");
  });

  it("normalizes template expressions without leaking implementation expressions", () => {
    const source = "const msg = `API ${res.status}: ${msg.slice(0, 200)}`;";
    const items = extractCopyItemsFromTs("/repo/src/components/Demo.tsx", source);
    expect(items[0]?.text).toBe("API {…}: {…}");
  });

  it("ignores internal event names and metadata property keys", () => {
    const source = `
      const event = "tuvi:open-settings";
      export const robots = { "max-image-preview": "large" };
    `;
    const items = extractCopyItemsFromTs("/repo/src/app/layout.tsx", source);
    expect(items).toHaveLength(0);
  });

  it("ignores internal cache-control header values", () => {
    const source = `const headers = { "Cache-Control": "no-cache, no-transform" };`;
    const items = extractCopyItemsFromTs("/repo/src/app/api/interpret/route.ts", source);
    expect(items).toHaveLength(0);
  });

  it("extracts PWA manifest copy values without treating keys as copy", () => {
    const manifest = JSON.stringify({
      name: "Tra Cứu Tử Vi AI",
      short_name: "Tử Vi AI",
      description: "Tra cứu lá số với AI.",
      start_url: "/",
    });

    const items = extractCopyItemsFromPublicFile("/repo/public/manifest.webmanifest", manifest);
    expect(items.map((item) => item.text)).toEqual([
      "Tra Cứu Tử Vi AI",
      "Tử Vi AI",
      "Tra cứu lá số với AI.",
    ]);
    expect(items.map((item) => item.key)).toEqual(["name", "short_name", "description"]);
  });
});

describe("copy audit rules", () => {
  it("flags English/tech leaks and deterministic fortune claims", () => {
    const items: CopyItem[] = [
      { id: "1", file: "src/components/Demo.tsx", line: 1, column: 1, screen: "unknown", context: "jsxText", text: "Tra Cứu Tử Vi AI" },
      { id: "2", file: "src/components/Demo.tsx", line: 2, column: 1, screen: "unknown", context: "jsxText", text: "Lá số này chắc chắn sẽ giàu" },
    ];

    const report = reportFor(items);
    expect(report.findings.map((finding) => finding.ruleId)).toContain("english-tech-leaks");
    expect(report.findings.map((finding) => finding.ruleId)).toContain("predictive-fortune-telling");
    expect(report.summary.blocker).toBeGreaterThan(0);
    expect(report.summary.error).toBeGreaterThan(0);
  });

  it("does not flag safety caveats that mention banned claims in negated form", () => {
    const items: CopyItem[] = [
      { id: "1", file: "src/components/ScienceScreen.tsx", line: 1, column: 1, screen: "science", context: "jsxText", text: "Ứng dụng không bán may rủi, không giải hạn, không đoán số." },
      { id: "2", file: "src/lib/pdf/builders/foreword.ts", line: 2, column: 1, screen: "pdf", context: "stringLiteral", text: "Khi sách phú dùng chữ đại hung, đây không phải nhãn số phận." },
    ];

    const report = reportFor(items);
    expect(report.findings.map((finding) => finding.ruleId)).not.toContain("predictive-fortune-telling");
  });

  it("allows domain-safe PDF wording while flagging bare PDF labels and English preview", () => {
    const items: CopyItem[] = [
      { id: "1", file: "src/components/ExportMenu.tsx", line: 1, column: 1, screen: "pdf", context: "jsxText", text: "Xuất tệp PDF" },
      { id: "2", file: "src/components/pdf/PdfExportOverlay.tsx", line: 2, column: 1, screen: "pdf", context: "jsxText", text: "Tải PDF" },
      { id: "3", file: "src/components/pdf/PdfExportOverlay.tsx", line: 3, column: 1, screen: "pdf", context: "jsxAttribute", text: "PDF preview" },
    ];

    const report = reportFor(items);
    const textsByFinding = report.findings.map((finding) => finding.text);
    expect(textsByFinding).not.toContain("Xuất tệp PDF");
    expect(report.findings.some((finding) => finding.ruleId === "bare-pdf-label" && finding.text === "Tải PDF")).toBe(true);
    expect(textsByFinding).toContain("PDF preview");
  });

  it("flags app code-switching and user-facing school references", () => {
    const items: CopyItem[] = [
      { id: "1", file: "src/components/ScienceScreen.tsx", line: 1, column: 1, screen: "science", context: "jsxText", text: "Trong app, phi hóa là lăng kính chính." },
      { id: "2", file: "src/app/layout.tsx", line: 2, column: 1, screen: "metadata", context: "metadata", text: "Luận giải sâu theo phái Việt và Trung Châu phái." },
    ];

    const report = reportFor(items);
    expect(report.findings.some((finding) => finding.message.includes("app"))).toBe(true);
    expect(report.findings.some((finding) => finding.message.includes("phái Việt"))).toBe(true);
    expect(report.findings.some((finding) => finding.message.includes("Trung Châu phái"))).toBe(true);
  });

  it("does not match banned terms inside longer English words", () => {
    const items: CopyItem[] = [
      { id: "1", file: "src/app/api/interpret/route.ts", line: 1, column: 1, screen: "unknown", context: "stringLiteral", text: "LLM credentials not configured" },
    ];

    const report = reportFor(items);
    expect(report.findings.filter((finding) => finding.text.includes("configured") && finding.message.includes("config"))).toHaveLength(0);
  });

  it("flags raw error propagation patterns from file text", () => {
    const items: CopyItem[] = [];
    const fileTexts = new Map([["src/components/Demo.tsx", `
      setError((e as Error).message);
      const message = err instanceof Error ? err.message : "Có sự cố không xác định";
      return <div>Có sự cố: {error}</div>;
    `]]);

    const report = auditItems(items, fileTexts);
    expect(report.findings.filter((finding) => finding.ruleId === "raw-error-interpolation")).toHaveLength(4);
  });
});
