import { LandingIntro } from "../landing/LandingIntro";
import { LandingNav } from "../landing/LandingNav";
import { Skel, SkelRegion } from "./Skel";
import "../story/volumes.css";
import { NavSkeleton } from "./NavSkeleton";

/**
 * Khớp OnboardScreen. Trang giới thiệu: tiêu đề thật (có sẵn trong HTML từ máy chủ), ô ngày sinh và kệ sách là khung chờ.
 * Dashboard: tiêu đề danh sách và hai dòng lá số.
 * `signedIn` chỉ đổi nút trên thanh của trang giới thiệu, đoán từ cookie phiên ở loading.tsx.
 */
export function HomeSkeleton({ landing, signedIn }: { landing?: boolean; signedIn?: boolean }) {
  return (
    <div className={landing ? "home land" : "home"}>
      {landing ? <LandingNav signedIn={signedIn} /> : <NavSkeleton />}
      {!landing ? (
        <main className="home-account">
          <div className="home-account-head"><h1>Hồ sơ của bạn</h1></div>
          <SkelRegion label="Đang tải danh sách hồ sơ">
            {[0, 1].map((i) => <div key={i} className="home-row"><Skel w="min(60%, 260px)" h={20} /></div>)}
          </SkelRegion>
        </main>
      ) : (
        <main>
          <LandingIntro>
            <div className="land-stage">
              <SkelRegion label="Đang chuẩn bị năm tập sách" style={{ display: "contents" }}>
                <div id="birth-form" className="land-bar"><Skel w="100%" h={76} r={12} /></div>
                <p className="land-sample"><Skel w={260} h={16} /></p>
                <div className="vols-box"><div className="vols">
                  {["tuvi", "hoangdao", "thanso", "canxuong", "caoly"].map((k) => <div key={k} className="vol" data-vol={k} data-open={k === "tuvi"} />)}
                </div></div>
              </SkelRegion>
            </div>
          </LandingIntro>
        </main>
      )}
    </div>
  );
}
