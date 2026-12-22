"use client";

/**
 * Trang "Nhật ký" của lá số (/dashboard/chart/<id>/nhat-ky?cung=&van=). Dữ liệu CHỈ ở localStorage (lib/local-store.ts).
 * ph-no-capture: chữ người dùng viết không được vào bản ghi phiên (PostHog chỉ tự che ô nhập, không che chữ đã hiện).
 */
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Section, fmtDate } from "@/components/agent/agent-ui";
import { deleteJournalEntry, loadJournal, saveJournalEntry, updateJournalEntry, type JournalEntry } from "@/lib/local-store";
import { PALACE_PROMPTS } from "@/lib/palace-questions";

const PALACES = Object.keys(PALACE_PROMPTS);
const READ_ERROR = "Không đọc được nhật ký trên trình duyệt này. Dữ liệu cũ vẫn được giữ nguyên, chưa ghi thêm được.";
const WRITE_ERROR = "Chưa lưu được: trình duyệt đang chặn hoặc đã hết chỗ lưu. Chữ bạn viết vẫn còn trong ô.";

const read = (chartId: string) => {
  try { return { entries: loadJournal(chartId), error: null }; } catch { return { entries: [] as JournalEntry[], error: READ_ERROR }; }
};
// Bản nháp sống theo tab: lỡ chuyển trang khi chưa bấm lưu thì chữ vẫn còn.
const draftKey = (chartId: string) => `tuvi.journal.draft.${chartId}`;
type Draft = { palace: string; answer: string };
const readDraft = (chartId: string): Draft | null => { try { return JSON.parse(sessionStorage.getItem(draftKey(chartId)) ?? "null"); } catch { return null; } };
const keepDraft = (chartId: string, d: Draft) => { try { sessionStorage.setItem(draftKey(chartId), JSON.stringify(d)); } catch { /* không có nháp cũng được */ } };

const place = (e: JournalEntry) => (e.palace ? `Cung ${e.palace}` : "Ghi chung");

export function JournalSettings({ chartId, chartName }: { chartId: string; chartName: string }) {
  const search = useSearchParams();
  const fromUrl = search?.get("cung") ?? "";
  const [period, setPeriod] = useState((search?.get("van") ?? "").slice(0, 60));
  const [draft] = useState(() => readDraft(chartId));
  const [palace, setPalace] = useState(PALACES.includes(fromUrl) ? fromUrl : draft?.palace ?? "");
  const [hint, setHint] = useState(0);
  const [answer, setAnswer] = useState(draft?.answer ?? "");
  const [{ entries, error }, setData] = useState(() => read(chartId));
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [filter, setFilter] = useState("*");
  const [editing, setEditing] = useState<{ key: string; text: string } | null>(null);

  const prompts = palace ? PALACE_PROMPTS[palace] : null;
  const prompt = prompts ? prompts[hint % prompts.length] : "";
  const used = [...new Set(entries.map((e) => e.palace))];
  const shown = filter === "*" ? entries : entries.filter((e) => e.palace === filter);

  /** Ghi xuống máy rồi đọc lại; hỏng thì báo và trả false để giữ chữ đang viết. */
  function commit(write: () => void, done: string): boolean {
    try { write(); } catch { setStatus({ ok: false, text: WRITE_ERROR }); return false; }
    setData(read(chartId));
    setStatus({ ok: true, text: done });
    return true;
  }
  function write(next: Draft) { setPalace(next.palace); setAnswer(next.answer); keepDraft(chartId, next); setStatus(null); }

  function save(ev: React.FormEvent) {
    ev.preventDefault();
    const text = answer.trim();
    if (!text) { setStatus({ ok: false, text: "Viết vài chữ rồi hãy lưu." }); return; }
    if (!commit(() => saveJournalEntry({ chartId, palace, period: period || undefined, prompt, answer: text }), "Đã lưu trên thiết bị này.")) return;
    setAnswer("");
    keepDraft(chartId, { palace, answer: "" });
    setFilter("*"); // mục vừa ghi luôn hiện ra ở đầu danh sách
  }

  function remove(e: JournalEntry) {
    if (confirm("Xoá ghi chép này? Không khôi phục được.")) commit(() => deleteJournalEntry(chartId, e.createdAt), "Đã xoá ghi chép.");
  }

  function download() {
    const text = entries
      .map((e) => [[fmtDate(e.createdAt, true), place(e), e.period].filter(Boolean).join(" · "), e.prompt && `Gợi ý: ${e.prompt}`, e.answer].filter(Boolean).join("\n"))
      .join("\n\n---\n\n");
    const url = URL.createObjectURL(new Blob([`Nhật ký quan sát · ${chartName}\n\n${text}\n`], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "nhat-ky-quan-sat.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="ph-no-capture">
      <Section
        title="Ghi mới"
        desc="Nhật ký chỉ nằm trong trình duyệt này: không gửi lên máy chủ, không dùng để luận giải, không trợ lý nào đọc được. Đổi máy hoặc xoá dữ liệu trình duyệt là mất, Safari còn có thể tự xoá sau bảy ngày bạn không mở trang, nên thỉnh thoảng hãy tải về."
      >
        {error ? <p role="alert" className="pg-err">{error}</p> : (
          <form onSubmit={save} style={{ display: "grid", gap: 14 }}>
            <label className="pg-field">
              <span>Ghi về</span>
              <select className="select" value={palace} onChange={(e) => { write({ palace: e.target.value, answer }); setHint(0); }}>
                <option value="">Ghi chung</option>
                {PALACES.map((p) => <option key={p} value={p}>Cung {p}</option>)}
              </select>
            </label>
            {period && (
              <p className="pg-dim">
                Gắn với <b>{period}</b>. <button type="button" className="pg-link" onClick={() => setPeriod("")}>Bỏ gắn</button>
              </p>
            )}
            <div className="pg-field">
              <label htmlFor="nk-answer">Điều bạn quan sát</label>
              {prompt && (
                <p id="nk-hint" className="pg-dim">
                  {prompt} <button type="button" className="pg-link" onClick={() => setHint(hint + 1)}>Gợi ý khác</button>
                </p>
              )}
              <textarea id="nk-answer" className="input" rows={6} value={answer} aria-describedby={prompt ? "nk-hint" : undefined} onChange={(e) => write({ palace, answer: e.target.value })} />
            </div>
            <div className="pg-actions" style={{ alignItems: "center" }}>
              <span role="status" className={status?.ok ? "pg-ok" : "pg-err"} style={{ flex: "1 1 200px", minWidth: 0 }}>{status?.text}</span>
              <button type="submit" className="btn btn-accent">Lưu ghi chép</button>
            </div>
          </form>
        )}
      </Section>

      {!error && (
        <Section
          title="Đã ghi"
          desc={entries.length ? `${entries.length} ghi chép, mới nhất ở trên.` : undefined}
          aside={entries.length > 0 && <button type="button" className="btn btn-ghost" onClick={download}>Tải về dạng chữ</button>}
        >
          {entries.length === 0 && <p className="pg-dim">Chưa có ghi chép nào cho hồ sơ này.</p>}
          {used.length > 1 && (
            <label className="pg-field">
              <span>Lọc theo</span>
              <select className="select" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="*">Tất cả</option>
                {used.map((p) => <option key={p} value={p}>{p ? `Cung ${p}` : "Ghi chung"}</option>)}
              </select>
            </label>
          )}
          {shown.length > 0 && (
            <div className="pg-list">
              {shown.map((e) => {
                const edit = editing?.key === e.createdAt ? editing : null;
                return (
                  <article key={e.createdAt} className="pg-entry">
                    <div><b>{place(e)}</b> {e.period && <span className="pg-badge">{e.period}</span>}</div>
                    <span className="pg-dim">{fmtDate(e.createdAt, true)}{e.updatedAt ? `, sửa ${fmtDate(e.updatedAt, true)}` : ""}</span>
                    {e.prompt && <blockquote>{e.prompt}</blockquote>}
                    {edit
                      ? <textarea className="input" aria-label="Sửa ghi chép" autoFocus value={edit.text} onChange={(ev) => setEditing({ ...edit, text: ev.target.value })} />
                      : <p className="pg-note">{e.answer}</p>}
                    <div className="pg-actions">
                      {edit ? (
                        <>
                          <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Thôi</button>
                          <button type="button" className="btn btn-accent" disabled={!edit.text.trim()}
                            onClick={() => { if (commit(() => updateJournalEntry(chartId, e.createdAt, edit.text.trim()), "Đã lưu bản sửa.")) setEditing(null); }}>Lưu bản sửa</button>
                        </>
                      ) : (
                        <>
                          <button type="button" className="btn btn-ghost" onClick={() => setEditing({ key: e.createdAt, text: e.answer })}>Sửa</button>
                          <button type="button" className="btn btn-danger" onClick={() => remove(e)}>Xoá</button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Section>
      )}
    </div>
  );
}
