/**
 * Public API for pdfmake doc-definition builders.
 *
 * Each builder is a pure function (data) → PdfContent[]. Caller (Agent D's
 * report builder) concatenates the arrays into the doc definition's `content`.
 */

export { buildCoverPage } from "./cover";
export { buildForeword } from "./foreword";
export { buildChartFrame } from "./chart-frame";
export { buildPalaceSection } from "./palace-section";
export { buildDomainSection } from "./domain-section";
export { buildPeriodSection } from "./period-section";
export { buildGlossary } from "./glossary";
export { buildMarkdownContent } from "./markdown";
