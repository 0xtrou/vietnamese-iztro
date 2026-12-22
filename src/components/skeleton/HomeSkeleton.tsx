import { LandingIntro } from "../landing/LandingIntro";
import { LandingNav } from "../landing/LandingNav";
import { Skel, SkelRegion } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";

/**
 * Khớp OnboardScreen. Khách: tiêu đề thật (có sẵn trong HTML từ máy chủ), form và lá số là khung chờ.
 * Đã đăng nhập: tiêu đề danh sách và hai dòng lá số.
 * `signedIn` đoán từ cookie phiên ở loading.tsx.
 */
export function HomeSkeleton({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <div className="home">
      {signedIn ? <NavSkeleton /> : <LandingNav />}
      {signedIn ? (
        <main className="home-account">
          <div className="home-account-head"><h1>Lá số của bạn</h1></div>
          <SkelRegion label="Đang tải danh sách lá số">
            {[0, 1].map((i) => <div key={i} className="home-row"><Skel w="min(60%, 260px)" h={20} /></div>)}
          </SkelRegion>
        </main>
      ) : (
        <main>
          <LandingIntro />
          <div id="birth-form" className="home-window">
            <SkelRegion label="Đang chuẩn bị lá số" style={{ display: "contents" }}>
              <div className="home-window-bar"><Skel w={220} h={16} /></div>
              <div className="home-form">{[0, 1, 2, 3].map((i) => <div key={i} className="home-field"><Skel w="100%" h={46} r={10} /></div>)}</div>
              <div className="home-grid is-loading"><Skel w="100%" h="100%" r={12} /></div>
              <div className="home-reading"><Skel w="60%" h={28} /><Skel w="100%" h={90} /></div>
            </SkelRegion>
          </div>
        </main>
      )}
    </div>
  );
}
