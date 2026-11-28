import { SkelRegion, Skel } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";

/**
 * Khớp OnboardScreen (maxWidth 760): tiêu đề, (danh sách lá số | gợi ý đăng nhập), form an lá số.
 * `signedIn` đoán từ cookie phiên ở loading.tsx; mặc định là khách (hộp gợi ý đăng nhập).
 */
export function HomeSkeleton({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div style={{ minHeight: "100vh", background: "var(--paper)" }}>
      <style>{`
        .sk-home-p { height: 48px; }
        .sk-home-h1 { height: calc(clamp(26px, 6vw, 38px) * 1.15); }
        .sk-home-hint { height: 46px; }
        .sk-home-p > :nth-child(3) { display: none; }
        .sk-home-ft-t { height: 18px; }
        .sk-home-btn { width: 88px; margin-left: auto; }
        @media (max-width: 600px) { .sk-home-p { height: 72px; } .sk-home-p > :nth-child(3) { display: flex; } .sk-home-hint { height: 65px; } .sk-home-ft-t { height: 36px; flex-basis: 100% !important; } .sk-home-btn { width: 100%; } }
      `}</style>
      <NavSkeleton />
      <main className="screen-main" style={{ maxWidth: 760 }}>
        <SkelRegion label="Đang tải trang chủ">
          <div style={{ marginBottom: 40 }}>
            <div style={{ height: 17, marginBottom: 8, display: "flex", alignItems: "center" }}><Skel w={150} h={11} /></div>
            <div className="sk-home-h1" style={{ display: "flex", alignItems: "center" }}><Skel w={240} h="80%" r={8} style={{ maxWidth: "100%" }} /></div>
            <div className="sk-home-p" style={{ marginTop: 16, maxWidth: 520, display: "flex", flexDirection: "column" }}>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Skel w="100%" h={14} /></div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Skel w="80%" h={14} /></div>
              <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Skel w="50%" h={14} /></div>
            </div>
          </div>

          {signedIn ? (
            <section style={{ marginBottom: 36 }}>
              <div style={{ height: 17, marginBottom: 12, display: "flex", alignItems: "center" }}><Skel w={170} h={11} /></div>
              <div style={{ display: "grid", gap: 8 }}>
                {[0, 1].map((i) => (
                  <div key={i} className="surface" style={{ padding: "12px 16px", borderRadius: 12, background: "var(--paper-raised)", height: 73, boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
                    <Skel w={160} h={18} />
                    <Skel w={230} h={13} />
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <div
              className="sk-home-hint"
              style={{ marginBottom: 24, padding: "12px 16px", border: "1px solid var(--rule)", borderLeft: "3px solid var(--accent)", borderRadius: 12, background: "var(--paper-raised)", boxSizing: "border-box", display: "flex", alignItems: "center" }}
            >
              <Skel w="85%" h={14} />
            </div>
          )}

          <div className="surface onboard-form" style={{ padding: 24, borderRadius: 14, background: "var(--paper-raised)" }}>
            <div style={{ height: 17, marginBottom: 18, display: "flex", alignItems: "center" }}><Skel w={130} h={11} /></div>
            <Field />
            <div className="form-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Field />
              <Field />
            </div>
            <Field>
              <div className="form-3col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
                <Skel w="100%" h={41} r={8} />
                <Skel w="100%" h={41} r={8} />
                <Skel w="100%" h={41} r={8} />
              </div>
            </Field>
            <Field />
            <Field />
            <div style={{ marginTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div className="sk-home-ft-t" style={{ maxWidth: 360, flex: "1 1 200px", display: "flex", alignItems: "center" }}><Skel w="100%" h={14} /></div>
              <div className="sk-home-btn"><Skel w="100%" h={43} r={10} /></div>
            </div>
          </div>
        </SkelRegion>
      </main>
    </div>
  );
}

function Field({ children }: { children?: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ height: 18, marginBottom: 6, display: "flex", alignItems: "center" }}><Skel w={90} h={11} /></div>
      {children ?? <Skel w="100%" h={41} r={8} />}
    </div>
  );
}
