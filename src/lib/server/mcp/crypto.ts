/** Tiện ích mật mã cho token MCP / OAuth — chỉ dùng Web Crypto (chạy được trên Workers + Node). */

const B64 = /[+/=]/g;

export function base64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(B64, (c) => (c === "+" ? "-" : c === "/" ? "_" : ""));
}

export async function sha256Bytes(input: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input)));
}

/** SHA-256 dạng hex — thứ duy nhất server lưu cho token/code. */
export async function sha256Hex(input: string): Promise<string> {
  return [...(await sha256Bytes(input))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Chuỗi ngẫu nhiên 256-bit: `<prefix><base64url>`. */
export function randomToken(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return `${prefix}${base64url(bytes)}`;
}

export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const VERIFIER_RE = /^[A-Za-z0-9\-._~]{43,128}$/;

/** PKCE S256: base64url(SHA256(verifier)) phải bằng challenge. */
export async function verifyPkceS256(verifier: string, challenge: string): Promise<boolean> {
  if (!VERIFIER_RE.test(verifier)) return false;
  return timingSafeEqual(base64url(await sha256Bytes(verifier)), challenge);
}

export const TOKEN_PREFIX = {
  manual: "tv_ro_",
  manualWrite: "tv_rw_",
  clientSecret: "tv_cs_",
  access: "tv_oa_",
  refresh: "tv_or_",
  code: "tv_oc_",
} as const;
