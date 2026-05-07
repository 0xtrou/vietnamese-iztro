#!/usr/bin/env -S npx tsx
import { execFileSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import ts from "typescript";
import config from "../copy-audit.config";

export type CopyContext = "jsxText" | "jsxAttribute" | "stringLiteral" | "templateLiteral" | "metadata" | "svgText" | "fileScan";
export type Severity = "info" | "warn" | "error" | "blocker";

export interface CopyItem {
  id: string;
  file: string;
  line: number;
  column: number;
  screen: string;
  context: CopyContext;
  key?: string;
  text: string;
}

export interface CopyFinding {
  id: string;
  ruleId: string;
  severity: Severity;
  file: string;
  line: number;
  column?: number;
  screen: string;
  context: CopyContext | "screen";
  text: string;
  message: string;
  whyItMatters: string;
  suggestion?: string;
  confidence: number;
}

export interface CopyAuditReport {
  score: number;
  summary: Record<Severity, number>;
  itemCount: number;
  findings: CopyFinding[];
  screens: Record<string, { score: number; itemCount: number; findingCount: number }>;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const DEFAULT_PATHS = [
  "src/app",
  "src/components",
  "src/lib/pdf",
  "src/lib/chart-center-info.ts",
  "src/lib/user-facing-errors.ts",
  "src/lib/palace-meanings.ts",
  "src/lib/palace-questions.ts",
  "src/lib/branch-relations.ts",
  "src/lib/star-descriptions.ts",
  "src/lib/interpretation/overview.ts",
  "src/lib/interpretation/domain-pack.ts",
  "src/lib/interpretation/annotations.ts",
  "src/lib/interpretation/axes.ts",
  "src/lib/interpretation/triangles.ts",
  "src/lib/interpretation/clusters.ts",
  "src/lib/interpretation/special-patterns.ts",
  "public/manifest.webmanifest",
  "public/og.svg",
  "public/offline.html",
  "public/sw.js",
];
const SKIP_DIRS = new Set(["node_modules", ".next", ".git", "coverage", "dist"]);
const SKIP_JSX_ATTRS = new Set(["className", "href", "src", "style", "type", "value", "id", "key", "role", "width", "height", "sizes", "rel", "target", "download"]);
const USER_ATTRS = new Set(["title", "aria-label", "placeholder", "alt", "description", "label"]);
const VIETNAMESE_MARKERS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]|\b(lá số|luận|cung|sao|mệnh|thân|tử vi|đẩu số|đăng nhập|tải|xuất|đang|không|chưa|dữ liệu|báo cáo|gợi ý|quan sát)\b/i;
const PATHISH = /^(https?:|\/|\.\/|\.\.\/|[A-Z_]+$|x-[a-z0-9_-]+$|cache-control$|content-type$|application\/|text\/|[a-z0-9_-]+\/[a-z0-9_./-]+$|[a-z0-9_.-]+\.(png|svg|jpg|jpeg|webp|ico|json|css|js|ts|tsx)$)/i;
const INTERNAL_NON_COPY = /^(\[.*\].*|\{…\}\/.*|no-cache|no-transform|no-cache,\s*no-transform|keep-alive|text\/event-stream|application\/json|charset=utf-8|[a-z]+:[a-z0-9_-]+)$/i;
const TECH_ERROR_PATTERNS = [
  /API\s*\$?\{?\w*/i,
  /LLM\s+(upstream|credentials|timeout|error)/i,
  /stream error/i,
  /Invalid login credentials/i,
  /Cannot read properties/i,
  /Unexpected token/i,
  /Failed to fetch/i,
  /Unauthorized/i,
  /Quota exceeded/i,
];
const ERROR_INTERPOLATION_PATTERNS = [
  /Có sự cố:\s*\{\s*error\s*\}/,
  /setError\(\(e as Error\)\.message\)/,
  /setError\(error\.message\)/,
  /setError\(err instanceof Error \? err\.message : String\(err\)\)/,
  /err instanceof Error \? err\.message : ["'][^"']+["']/,
  /const\s+message\s*=\s*err instanceof Error \? err\.message/,
  /setStatus\(\{\s*kind:\s*["']error["'][\s\S]{0,120}message:\s*error\.message/,
  /throw new Error\(`API \$\{res\.status\}/,
];
const SEVERITY_PENALTY: Record<Severity, number> = { info: 0.05, warn: 2, error: 6, blocker: 15 };

function rel(filePath: string) {
  return path.relative(ROOT, filePath).replace(/\\/g, "/");
}

function parseArgs(argv: string[]) {
  const args = new Map<string, string | boolean>();
  for (let i = 0; i < argv.length; i += 1) {
    const part = argv[i];
    if (!part.startsWith("--")) continue;
    const [rawKey, inlineValue] = part.slice(2).split("=", 2);
    if (inlineValue !== undefined) {
      args.set(rawKey, inlineValue);
      continue;
    }
    const next = argv[i + 1];
    if (next && !next.startsWith("--")) {
      args.set(rawKey, next);
      i += 1;
    } else {
      args.set(rawKey, true);
    }
  }
  return args;
}

function collectFiles(paths: string[], changedOnly: boolean) {
  const changed = changedOnly ? new Set(changedFiles()) : null;
  const files: string[] = [];
  for (const input of paths) {
    const abs = path.resolve(ROOT, input);
    if (!existsSync(abs)) continue;
    const stat = statSync(abs);
    if (stat.isFile()) {
      if (shouldRead(abs) && (!changed || changed.has(rel(abs)))) files.push(abs);
      continue;
    }
    walk(abs, files, changed);
  }
  return [...new Set(files)].sort();
}

function walk(dir: string, out: string[], changed: Set<string> | null) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const abs = path.join(dir, entry);
    const stat = statSync(abs);
    if (stat.isDirectory()) {
      walk(abs, out, changed);
      continue;
    }
    if (shouldRead(abs) && (!changed || changed.has(rel(abs)))) out.push(abs);
  }
}

function changedFiles() {
  try {
    const output = execFileSync("git", ["diff", "--name-only", "HEAD"], { cwd: ROOT, encoding: "utf8" });
    return output.split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

function shouldRead(filePath: string) {
  const r = rel(filePath);
  if (r.includes("/api/") && !r.endsWith("src/app/api/interpret/route.ts")) return false;
  if (r.includes(".test.") || r.startsWith("tests/")) return false;
  return /\.(ts|tsx|webmanifest|svg|html|js)$/.test(filePath);
}

export function screenForFile(file: string) {
  const r = file.replace(/\\/g, "/");
  for (const [screen, patterns] of Object.entries(config.screenFiles)) {
    if (patterns.some((pattern) => r.includes(pattern))) return screen;
  }
  return "unknown";
}

function isUserFacingText(text: string) {
  const trimmed = text.trim();
  if (trimmed.length < 2 || trimmed.length > 900) return false;
  if (PATHISH.test(trimmed) || INTERNAL_NON_COPY.test(trimmed)) return false;
  if (/^[a-zA-Z0-9_.:-]+$/.test(trimmed) && !hasBannedTerm(trimmed)) return false;
  return VIETNAMESE_MARKERS.test(trimmed) || hasBannedTerm(trimmed) || TECH_ERROR_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function hasBannedTerm(text: string) {
  return Object.keys(config.bannedUserFacing).some((term) => termRegex(term).test(text));
}

function termRegex(term: string) {
  if (/^[A-Z]+$/.test(term)) return new RegExp(`(^|[^A-Za-z0-9_])${escapeRegExp(term)}($|[^A-Za-z0-9_])`, "u");
  return new RegExp(`(^|[^\\p{L}\\p{N}_])${escapeRegExp(term)}($|[^\\p{L}\\p{N}_])`, "iu");
}

function escapeRegExp(input: string) {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function positionOf(sourceFile: ts.SourceFile, node: ts.Node) {
  const pos = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  return { line: pos.line + 1, column: pos.character + 1 };
}

function keyForNode(node: ts.Node) {
  const parent = node.parent;
  if (ts.isJsxAttribute(parent)) return parent.name.getText();
  if (ts.isPropertyAssignment(parent)) return parent.name.getText().replace(/["']/g, "");
  if (ts.isVariableDeclaration(parent) && parent.name) return parent.name.getText();
  return undefined;
}

function shouldIncludeStringLiteral(node: ts.StringLiteral | ts.NoSubstitutionTemplateLiteral) {
  const parent = node.parent;
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) return false;
  if (ts.isJsxAttribute(parent)) {
    const name = parent.name.getText();
    if (SKIP_JSX_ATTRS.has(name)) return false;
    if (USER_ATTRS.has(name)) return true;
  }
  if (ts.isPropertyAssignment(parent) && parent.name === node) return false;
  if (ts.isPropertyAssignment(parent)) {
    const name = parent.name.getText().replace(/["']/g, "");
    if (["title", "description", "name", "short_name", "alt", "label", "message"].includes(name)) return true;
  }
  return isUserFacingText(node.text);
}

export function extractCopyItemsFromTs(filePath: string, text: string): CopyItem[] {
  const sourceFile = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const items: CopyItem[] = [];
  const file = rel(filePath);
  const screen = screenForFile(file);
  let idx = 0;

  function add(node: ts.Node, context: CopyContext, raw: string, key?: string) {
    if (hasSkippedJsxAttributeAncestor(node)) return;
    const normalized = raw.replace(/\s+/g, " ").trim();
    if (!isUserFacingText(normalized)) return;
    const pos = positionOf(sourceFile, node);
    idx += 1;
    items.push({ id: `${file}:${pos.line}:${pos.column}:${idx}`, file, line: pos.line, column: pos.column, screen, context, key, text: normalized });
  }

  function visit(node: ts.Node) {
    if (ts.isJsxText(node)) add(node, "jsxText", node.getText(sourceFile));
    if (ts.isStringLiteral(node) && shouldIncludeStringLiteral(node)) add(node, ts.isJsxAttribute(node.parent) ? "jsxAttribute" : "stringLiteral", node.text, keyForNode(node));
    if (ts.isNoSubstitutionTemplateLiteral(node) && shouldIncludeStringLiteral(node)) add(node, "templateLiteral", node.text, keyForNode(node));
    if (ts.isTemplateExpression(node) && !isSkippedJsxAttributeExpression(node)) add(node, "templateLiteral", templateExpressionCopy(node), keyForNode(node));
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return items;
}

function isSkippedJsxAttributeExpression(node: ts.Node) {
  const parent = node.parent;
  const grandparent = parent?.parent;
  if (!parent || !grandparent) return false;
  if (!ts.isJsxExpression(parent) || !ts.isJsxAttribute(grandparent)) return false;
  return SKIP_JSX_ATTRS.has(grandparent.name.getText());
}

function hasSkippedJsxAttributeAncestor(node: ts.Node) {
  let current: ts.Node | undefined = node.parent;
  while (current) {
    if (ts.isJsxAttribute(current) && SKIP_JSX_ATTRS.has(current.name.getText())) return true;
    current = current.parent;
  }
  return false;
}

function templateExpressionCopy(node: ts.TemplateExpression) {
  const parts = [node.head.text];
  for (const span of node.templateSpans) {
    parts.push("{…}");
    parts.push(span.literal.text);
  }
  return parts.join("");
}

export function extractCopyItemsFromPublicFile(filePath: string, text: string): CopyItem[] {
  const file = rel(filePath);
  const screen = screenForFile(file);
  const items: CopyItem[] = [];
  let idx = 0;
  const push = (line: number, column: number, context: CopyContext, raw: string, key?: string) => {
    const normalized = raw.replace(/\s+/g, " ").trim();
    if (!isUserFacingText(normalized)) return;
    idx += 1;
    items.push({ id: `${file}:${line}:${column}:${idx}`, file, line, column, screen, context, key, text: normalized });
  };

  if (file.endsWith(".webmanifest")) {
    const parsed = JSON.parse(text) as Record<string, unknown>;
    for (const key of ["name", "short_name", "description"]) {
      const value = parsed[key];
      if (typeof value === "string") push(lineOf(text, value), 1, "metadata", value, key);
    }
    return items;
  }

  const textMatches = [...text.matchAll(/>([^<>]{2,})</g)];
  for (const match of textMatches) {
    const value = match[1].trim();
    if (!value) continue;
    push(lineOf(text, value), 1, "svgText", value);
  }
  return items;
}

function lineOf(haystack: string, needle: string) {
  const index = haystack.indexOf(needle);
  if (index < 0) return 1;
  return haystack.slice(0, index).split("\n").length;
}

function extractItems(files: string[]) {
  const items: CopyItem[] = [];
  for (const filePath of files) {
    const text = readFileSync(filePath, "utf8");
    if (/\.(ts|tsx)$/.test(filePath)) items.push(...extractCopyItemsFromTs(filePath, text));
    else items.push(...extractCopyItemsFromPublicFile(filePath, text));
  }
  return items;
}

export function auditItems(items: CopyItem[], fileTexts: Map<string, string>): CopyAuditReport {
  const findings: CopyFinding[] = [];
  for (const item of items) findings.push(...runItemRules(item));
  for (const [file, text] of fileTexts) findings.push(...runFileRules(file, text));
  findings.push(...runScreenRules(items));
  return buildReport(items, findings);
}

function runItemRules(item: CopyItem): CopyFinding[] {
  const findings: CopyFinding[] = [];
  for (const [term, suggestion] of Object.entries(config.bannedUserFacing)) {
    if (termRegex(term).test(item.text) && !isAllowedEnglishOnly(item.text, term)) {
      const severity = severityForBannedTerm(item, term);
      findings.push(finding(item, "english-tech-leaks", severity, `User-facing copy contains '${term}'.`, "Technical or English/product wording makes the UI feel translated and exposes implementation details.", suggestion, severity === "warn" ? 0.72 : 0.94));
    }
  }
  for (const claim of config.deterministicClaims) {
    const claimPattern = new RegExp(escapeRegExp(claim), "i");
    if (claimPattern.test(item.text) && !isNegatedOrQuotedClaim(item.text, claim)) {
      const shortQuotedLabel = item.text.trim().toLowerCase() === claim.toLowerCase() && item.context === "stringLiteral";
      findings.push(finding(item, "predictive-fortune-telling", shortQuotedLabel ? "warn" : "blocker", `Deterministic or fortune-telling claim: '${claim}'.`, "The product voice is gợi ý quan sát, not fixed fate or fear-based prediction.", "Rewrite as khuynh hướng, điểm quan sát, or remove the claim.", shortQuotedLabel ? 0.72 : 0.97));
    }
  }
  if (TECH_ERROR_PATTERNS.some((pattern) => pattern.test(item.text))) {
    findings.push(finding(item, "raw-technical-errors", "error", "Raw technical error may be visible to users.", "Users need a safe Vietnamese explanation, not API/provider/debug language.", "Map this to a Vietnamese user-safe message and log the raw detail server-side.", 0.92));
  }
  if (hasBarePdfLabel(item.text)) {
    findings.push(finding(item, "bare-pdf-label", "error", "PDF label needs a Vietnamese anchor.", "Bare PDF actions like 'Tải PDF' read like code-switching; the voice guide prefers 'tệp PDF' or 'báo cáo PDF'.", "Use 'Xuất tệp PDF', 'Tải tệp PDF', or 'Xem trước tệp PDF'.", 0.9));
  }
  const abstractCount = config.abstractTerms.filter((term) => new RegExp(escapeRegExp(term), "i").test(item.text)).length;
  if (abstractCount >= 3) {
    findings.push(finding(item, "abstract-stacking", "warn", `Dense abstract phrasing (${abstractCount} abstract terms).`, "AI-ish copy often stacks abstract nouns without telling users what they can do or see.", "Make the sentence concrete: name the lá số concept, action, or user outcome.", 0.78));
  }
  if (item.text.length > 160 && item.context !== "metadata") {
    findings.push(finding(item, "long-ui-copy", "info", "Long UI string may need screen-level review.", "Long inline copy often hides fragmented translation or repeated caveats.", "Review it in the screen flow instead of translating it as one isolated string.", 0.7));
  }
  return findings;
}

function hasBarePdfLabel(text: string) {
  if (/\b(tệp|báo cáo)\s+PDF\b/i.test(text)) return false;
  return /(^|[^\p{L}\p{N}_])(Xuất|Tải|Xem trước|Chưa tạo được)\s+PDF($|[^\p{L}\p{N}_])/iu.test(text);
}

function isNegatedOrQuotedClaim(text: string, claim: string) {
  const lower = text.toLowerCase();
  const index = lower.indexOf(claim.toLowerCase());
  if (index < 0) return false;
  const before = lower.slice(Math.max(0, index - 40), index);
  const negatedInSentence = new RegExp(`không\\s+(phải\\s+)?[^.。!?]{0,18}${escapeRegExp(claim.toLowerCase())}`).test(lower);
  return /không\s+(phải\s+)?$|không\s+bán\s+$|tránh\s+$|dùng\s+chữ\s+$|sách\s+phú\s+dùng\s+chữ\s+$|chữ\s+$|nhãn\s+$/.test(before) || negatedInSentence;
}

function severityForBannedTerm(item: CopyItem, term: string): Severity {
  if (item.screen === "legal" && !["AI", "LLM", "budget", "upstream"].includes(term)) return "warn";
  if (item.file.includes("pdf-smoke")) return "warn";
  return "error";
}

function isAllowedEnglishOnly(text: string, term: string) {
  if (!config.allowedEnglish.includes(term)) return false;
  return text.trim() === term;
}

function finding(item: CopyItem, ruleId: string, severity: Severity, message: string, whyItMatters: string, suggestion: string | undefined, confidence: number): CopyFinding {
  return {
    id: `${ruleId}:${item.id}`,
    ruleId,
    severity,
    file: item.file,
    line: item.line,
    column: item.column,
    screen: item.screen,
    context: item.context,
    text: item.text,
    message,
    whyItMatters,
    suggestion,
    confidence,
  };
}

function runFileRules(file: string, text: string): CopyFinding[] {
  const findings: CopyFinding[] = [];
  for (const pattern of ERROR_INTERPOLATION_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const item: CopyItem = { id: `${file}:${lineOf(text, match[0])}:1:fileScan`, file, line: lineOf(text, match[0]), column: 1, screen: screenForFile(file), context: "fileScan", text: match[0].slice(0, 180) };
    findings.push(finding(item, "raw-error-interpolation", "error", "Raw error value appears to be rendered or propagated to UI.", "Raw provider/API errors often contain English, secrets-adjacent details, or implementation language.", "Normalize errors through a Vietnamese user-facing message mapper before rendering.", 0.9));
  }
  return findings;
}

function runScreenRules(items: CopyItem[]): CopyFinding[] {
  const findings: CopyFinding[] = [];
  const byScreen = groupBy(items, (item) => item.screen);
  for (const [screen, screenItems] of byScreen) {
    const screenText = screenItems.map((item) => item.text).join("\n");
    const caveatHits = config.safetyCaveats.filter((term) => new RegExp(escapeRegExp(term), "i").test(screenText));
    if (caveatHits.length > 1) {
      findings.push(screenFinding(screen, screenItems[0], "repeated-safety-caveats", "warn", `Safety caveat repeats ${caveatHits.length} times in this screen.`, "Repeating caveats too often makes the product sound defensive and AI-padded.", "Keep one clear caveat per flow, then use neutral verbs like gợi ý, quan sát, có khuynh hướng.", 0.75));
    }
    const hasKhiaCanh = /khía cạnh/i.test(screenText);
    const hasTruc = /trục/i.test(screenText);
    if (hasKhiaCanh && hasTruc) {
      findings.push(screenFinding(screen, screenItems[0], "mixed-taxonomy", "warn", "Screen mixes 'khía cạnh' and 'trục'.", "Mixed labels make the rewritten UI feel assembled string-by-string.", "Choose one taxonomy for the screen, likely 'trục tổng luận' if approved.", 0.78));
    }
    for (const group of [["lá số", "chart", "biểu đồ", "bản đồ sao"], ["đường dẫn", "liên kết"]]) {
      const hits = group.filter((term) => new RegExp(escapeRegExp(term), "i").test(screenText));
      if (hits.length >= 3) {
        findings.push(screenFinding(screen, screenItems[0], "synonym-roulette", "warn", `Multiple labels for related actions/concepts: ${hits.join(", ")}.`, "Synonym roulette is a common AI rewrite smell: every string is acceptable alone, but the flow loses one voice.", "Pick canonical terms for this screen and apply them consistently.", 0.72));
      }
    }
    const actionCopyScreens = new Set(["auth", "canXuong", "chart", "legal", "metadata", "onboarding", "overview", "palace", "pdf", "science", "settings"]);
    const hasReadCopy = /(?:Đọc|Luận giải)/i.test(screenText);
    const hasAnalysisCopy = /Phân tích/i.test(screenText);
    if (actionCopyScreens.has(screen) && hasReadCopy && hasAnalysisCopy) {
      findings.push(screenFinding(screen, screenItems[0], "synonym-roulette", "warn", "Screen mixes 'đọc/luận giải' with 'phân tích'.", "The primary action should feel like one product voice, not alternating translations.", "Use 'Đọc luận giải' for user actions; reserve 'phân tích' for internal prompts or technical descriptions.", 0.78));
    }
  }
  return findings;
}

function screenFinding(screen: string, sample: CopyItem | undefined, ruleId: string, severity: Severity, message: string, whyItMatters: string, suggestion: string, confidence: number): CopyFinding {
  return {
    id: `${ruleId}:${screen}`,
    ruleId,
    severity,
    file: sample?.file ?? "(screen)",
    line: sample?.line ?? 1,
    column: sample?.column,
    screen,
    context: "screen",
    text: screen,
    message,
    whyItMatters,
    suggestion,
    confidence,
  };
}

function groupBy<T>(values: T[], keyFn: (value: T) => string) {
  const map = new Map<string, T[]>();
  for (const value of values) {
    const key = keyFn(value);
    map.set(key, [...(map.get(key) ?? []), value]);
  }
  return map;
}

function buildReport(items: CopyItem[], findings: CopyFinding[]): CopyAuditReport {
  const summary: Record<Severity, number> = { info: 0, warn: 0, error: 0, blocker: 0 };
  let penalty = 0;
  for (const item of findings) {
    summary[item.severity] += 1;
    penalty += SEVERITY_PENALTY[item.severity];
  }
  const byScreen = groupBy(items, (item) => item.screen);
  const screens: CopyAuditReport["screens"] = {};
  for (const [screen, screenItems] of byScreen) {
    const screenFindings = findings.filter((findingItem) => findingItem.screen === screen);
    const screenPenalty = screenFindings.reduce((sum, findingItem) => sum + SEVERITY_PENALTY[findingItem.severity], 0);
    screens[screen] = { score: Math.max(0, Math.round(100 - screenPenalty)), itemCount: screenItems.length, findingCount: screenFindings.length };
  }
  return { score: Math.max(0, Math.round(100 - penalty)), summary, itemCount: items.length, findings: findings.sort(compareFindings), screens };
}

function compareFindings(a: CopyFinding, b: CopyFinding) {
  const rank: Record<Severity, number> = { blocker: 0, error: 1, warn: 2, info: 3 };
  return rank[a.severity] - rank[b.severity] || a.file.localeCompare(b.file) || a.line - b.line;
}

function toMarkdown(report: CopyAuditReport) {
  const lines = [
    "# Copy Audit Report",
    "",
    `Score: ${report.score}/100`,
    `Items scanned: ${report.itemCount}`,
    "",
    "## Summary",
    "",
    `- Blockers: ${report.summary.blocker}`,
    `- Errors: ${report.summary.error}`,
    `- Warnings: ${report.summary.warn}`,
    `- Info: ${report.summary.info}`,
    "",
    "## Screen scores",
    "",
    "| Screen | Score | Items | Findings |",
    "|---|---:|---:|---:|",
    ...Object.entries(report.screens).sort().map(([screen, data]) => `| ${screen} | ${data.score} | ${data.itemCount} | ${data.findingCount} |`),
    "",
    "## Findings",
    "",
  ];
  for (const item of report.findings) {
    lines.push(`### ${item.severity.toUpperCase()} ${item.ruleId}`);
    lines.push("");
    lines.push(`- File: ${item.file}:${item.line}${item.column ? `:${item.column}` : ""}`);
    lines.push(`- Screen: ${item.screen}`);
    lines.push(`- Text: ${JSON.stringify(item.text)}`);
    lines.push(`- Issue: ${item.message}`);
    lines.push(`- Why: ${item.whyItMatters}`);
    if (item.suggestion) lines.push(`- Suggestion: ${item.suggestion}`);
    lines.push(`- Confidence: ${item.confidence}`);
    lines.push("");
  }
  return `${lines.join("\n")}\n`;
}

function toConsole(report: CopyAuditReport) {
  const lines = [
    `Copy Audit Score: ${report.score}/100`,
    `Scanned ${report.itemCount} copy items`,
    `Blockers: ${report.summary.blocker}  Errors: ${report.summary.error}  Warnings: ${report.summary.warn}  Info: ${report.summary.info}`,
    "",
  ];
  for (const item of report.findings.slice(0, 80)) {
    lines.push(`[${item.severity.toUpperCase()}] ${item.ruleId} ${item.file}:${item.line}`);
    lines.push(`  ${item.message}`);
    lines.push(`  Text: ${item.text}`);
    if (item.suggestion) lines.push(`  Suggestion: ${item.suggestion}`);
  }
  if (report.findings.length > 80) lines.push(`... ${report.findings.length - 80} more findings omitted. Use --format markdown/json for full report.`);
  return `${lines.join("\n")}\n`;
}

function loadFileTexts(files: string[]) {
  const map = new Map<string, string>();
  for (const filePath of files) map.set(rel(filePath), readFileSync(filePath, "utf8"));
  return map;
}

function writeOutput(outPath: string, content: string) {
  if (path.isAbsolute(outPath)) {
    throw new Error("--out must be a relative path inside the repository");
  }
  const abs = path.resolve(ROOT, outPath);
  const rootWithSep = `${ROOT}${path.sep}`;
  if (abs !== ROOT && !abs.startsWith(rootWithSep)) {
    throw new Error("--out must stay inside the repository");
  }
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, content);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const format = String(args.get("format") ?? "console");
  if (args.has("help")) {
    process.stdout.write(`Usage: npm run copy:audit -- [--format console|json|markdown] [--out path] [--changed] [--screen name] [--paths a,b] [--ci]\n\nReport-only by default. --ci exits 1 when blocker/error findings are present.\n`);
    return;
  }

  const out = args.get("out") ?? args.get("output");
  const ci = args.has("ci");
  const changed = args.has("changed");
  const screen = args.get("screen");
  const pathsArg = args.get("paths");
  const paths = typeof pathsArg === "string" ? pathsArg.split(",").map((value) => value.trim()).filter(Boolean) : DEFAULT_PATHS;
  const files = collectFiles(paths, changed);
  const allItems = extractItems(files);
  const items = typeof screen === "string" ? allItems.filter((item) => item.screen === screen) : allItems;
  const filesForReport = new Set(items.map((item) => item.file));
  const fileTexts = loadFileTexts(files.filter((file) => !screen || filesForReport.has(rel(file))));
  const report = auditItems(items, fileTexts);
  const output = format === "json" ? `${JSON.stringify(report, null, 2)}\n` : format === "markdown" ? toMarkdown(report) : toConsole(report);

  if (typeof out === "string") writeOutput(out, output);
  else process.stdout.write(output);

  if (ci && (report.summary.blocker > 0 || report.summary.error > 0)) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(2);
  });
}
