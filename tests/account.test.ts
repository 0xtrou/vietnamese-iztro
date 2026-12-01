import { describe, it, expect, vi, beforeEach } from "vitest";
import { FakeD1 } from "./_d1";

let db: FakeD1;
let session: { id: string; email: string } | null = null;
const sent: { to: string; code: string; type: string }[] = [];

vi.mock("@/lib/db/d1", async (orig) => ({ ...(await orig<typeof import("@/lib/db/d1")>()), getDB: () => db }));
vi.mock("@/lib/auth/session", () => ({ getSessionUser: async () => session, getAuth: () => ({}) }));
vi.mock("@/lib/auth/email", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth/email")>()),
  sendOtpEmail: async (to: string, code: string, type: string) => { sent.push({ to, code, type }); },
}));

import { requestAntiPhishingChallenge, setAntiPhishingCode, getAccountOverview, revealAntiPhishingCode } from "@/lib/actions/account";
import { renderMail, antiPhishingCodeForEmail } from "@/lib/auth/email";
import { isAllowedAvatarUrl } from "@/lib/auth/avatar-url";

beforeEach(() => {
  db = new FakeD1();
  db.seedUser("u1");
  db.seedUser("u2");
  session = { id: "u1", email: "u1@test.local" };
  sent.length = 0;
});

describe("mã chống lừa đảo", () => {
  it("cần đăng nhập", async () => {
    session = null;
    expect(await requestAntiPhishingChallenge()).toMatchObject({ error: expect.any(String) });
    expect(await setAntiPhishingCode("Abcd_1", "123456")).toMatchObject({ error: expect.any(String) });
  });
  it("đặt mã cần mã xác minh email; sai mã đếm lần thử; mã dùng một lần", async () => {
    expect(await setAntiPhishingCode("TraXanh_1", "123456")).toMatchObject({ error: expect.stringContaining("Chưa có mã") });
    await requestAntiPhishingChallenge();
    expect(sent[0]).toMatchObject({ to: "u1@test.local", type: "anti-phishing" });
    const otp = sent[0].code;
    const wrong = otp === "000000" ? "111111" : "000000";
    expect(await setAntiPhishingCode("TraXanh_1", wrong)).toMatchObject({ error: expect.stringContaining("còn 4 lần") });
    expect(await setAntiPhishingCode("có dấu", otp)).toMatchObject({ error: expect.stringContaining("4–20") });
    expect(await setAntiPhishingCode("TraXanh_1", otp)).toMatchObject({ ok: true, masked: "Tr•••••_1" });
    expect(await setAntiPhishingCode("Khac_2", otp)).toMatchObject({ error: expect.any(String) });
    expect(await revealAntiPhishingCode()).toEqual({ code: "TraXanh_1" });
    expect(await antiPhishingCodeForEmail("U1@TEST.LOCAL")).toBe("TraXanh_1");
    const ov = await getAccountOverview();
    expect(ov).toMatchObject({ antiPhishing: { set: true, masked: "Tr•••••_1" } });
  });
  it("sai 5 lần thì khoá mã; giới hạn 3 mã / 10 phút; mã mới huỷ mã cũ", async () => {
    await requestAntiPhishingChallenge();
    const first = sent[0].code;
    await requestAntiPhishingChallenge();
    expect(await setAntiPhishingCode("Abcd", first === sent[1].code ? "999999" : first)).toMatchObject({ error: expect.any(String) });
    await requestAntiPhishingChallenge();
    expect(await requestAntiPhishingChallenge()).toMatchObject({ error: expect.stringContaining("10 phút") });
    const otp = sent[2].code;
    const wrong = otp === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) await setAntiPhishingCode("Abcd", wrong);
    expect(await setAntiPhishingCode("Abcd", otp)).toMatchObject({ error: expect.stringContaining("quá nhiều") });
  });
  it("không đổi được mã của tài khoản khác", async () => {
    session = { id: "u2", email: "u2@test.local" };
    await requestAntiPhishingChallenge();
    const otp = sent[0].code;
    session = { id: "u1", email: "u1@test.local" };
    expect(await setAntiPhishingCode("Abcd", otp)).toMatchObject({ error: expect.stringContaining("Chưa có mã") });
  });
});

describe("thư", () => {
  it("có mã chống lừa đảo ở đầu thư, escape HTML", () => {
    const m = renderMail({ subject: "S", paragraphs: ["Xin <chào>"], code: "123456" }, "Ma_<b>");
    expect(m.text.startsWith("Mã chống lừa đảo: Ma_<b>")).toBe(true);
    expect(m.html).toContain("Ma_&lt;b&gt;");
    expect(m.html).not.toContain("<chào>");
    expect(renderMail({ subject: "S", paragraphs: ["x"] }, null).text).not.toContain("chống lừa đảo");
  });
});

describe("avatar URL", () => {
  it("chỉ nhận avatar tự host hoặc Google", () => {
    expect(isAllowedAvatarUrl("/api/avatar/abc_DEF-1?v=123")).toBe(true);
    expect(isAllowedAvatarUrl("https://lh3.googleusercontent.com/a/x")).toBe(true);
    expect(isAllowedAvatarUrl("https://evil.example/x.png")).toBe(false);
    expect(isAllowedAvatarUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedAvatarUrl("/api/avatar/../x")).toBe(false);
    expect(isAllowedAvatarUrl("https://googleusercontent.com.evil.example/x")).toBe(false);
  });
});
