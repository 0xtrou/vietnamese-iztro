import { Skel } from "./Skel";

/**
 * Skeleton bố cục sách (BookShell): mục lục hai phần bên trái 232px + trang sách rộng hết cột, hai cột chữ khi đủ chỗ.
 * Khớp CSS .book-shell / .book-side / .book-sheet ở globals.css; ≤900px đọc toàn màn hình, thanh trên 52px.
 */
export function BookSkeleton({ tocItems = 8 }: { tocItems?: number }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .skb-shell { display: grid; grid-template-columns: 232px minmax(0, 1fr); gap: 32px; align-items: start; }
        .skb-side { display: flex; flex-direction: column; gap: 4px; }
        .skb-toggle { display: none; }
        .skb-part { padding: 8px 12px; display: flex; flex-direction: column; gap: 6px; }
        .skb-item { padding: 8px 12px; display: flex; gap: 10px; align-items: center; }
        .skb-sheet { width: 100%; height: calc(clamp(420px, 100vh - 385px, 820px) + 70px); overflow: hidden; column-gap: 80px; column-fill: auto; box-sizing: border-box; background: var(--paper-raised); border: 1px solid var(--rule-soft); border-radius: 6px; box-shadow: 0 1px 0 var(--rule-soft), 0 10px 30px var(--shadow); padding: 40px 64px 28px; margin-top: 44px; }
        @media (min-width: 1180px) { .skb-sheet { column-count: 2; } }
        .skb-sec { margin-top: 30px; break-inside: avoid; }
        .skb-sec-head { display: flex; gap: 12px; align-items: center; padding-bottom: 10px; border-bottom: 1px solid var(--rule-soft); margin-bottom: 14px; }
        @media (max-width: 900px) {
          .skb-shell { position: fixed; inset: 0; z-index: 80; display: flex; flex-direction: column; align-items: stretch; gap: 0; background: var(--paper-raised); }
          .skb-side > :not(.skb-toggle) { display: none !important; }
          .skb-toggle { display: flex; align-items: center; justify-content: center; height: 52px; box-sizing: border-box; border-bottom: 1px solid var(--rule-soft); background: var(--paper); }
          .skb-sheet { margin: 0; height: auto; border: none; border-radius: 0; box-shadow: none; padding: 24px 22px; }
        }
      ` }} />
      <div className="skb-shell">
        <aside className="skb-side" aria-hidden="true">
          <div className="skb-toggle"><Skel w={110} h={14} /></div>
          <div style={{ padding: "0 12px 4px" }}><Skel w={60} h={10} /></div>
          <div className="skb-part"><Skel w={46} h={10} /><Skel w={90} h={16} r={4} /></div>
          <div style={{ display: "flex", flexDirection: "column", gap: 1, marginTop: 4 }}>
            {Array.from({ length: tocItems }, (_, i) => (
              <div key={i} className="skb-item"><Skel w={14} h={10} /><Skel w={`${[70, 85, 55, 60, 80, 50, 75, 65][i % 8]}%`} h={14} r={4} /></div>
            ))}
          </div>
          <div className="skb-part" style={{ marginTop: 10, paddingTop: 18, borderTop: "1px solid var(--rule-soft)" }}><Skel w={50} h={10} /><Skel w={120} h={16} r={4} /></div>
        </aside>
        <div style={{ minWidth: 0 }} aria-hidden="true">
          <div className="skb-sheet">
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <Skel w={140} h={10} />
              <Skel w={280} h={30} r={6} style={{ maxWidth: "100%" }} />
              <div style={{ width: 56, height: 1, background: "var(--rule)", marginTop: 6 }} />
            </div>
            {[7, 6, 8].map((n, s) => (
              <div key={s} className="skb-sec">
                <div className="skb-sec-head"><Skel w={14} h={14} r={3} /><Skel w={[180, 220, 160][s]} h={20} r={4} /></div>
                <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                  {Array.from({ length: n }, (_, i) => (
                    <Skel key={i} w={i === n - 1 ? "55%" : "100%"} h={14} r={4} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
