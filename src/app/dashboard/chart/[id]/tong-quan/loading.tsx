import { NavSkeleton } from "@/components/skeleton/NavSkeleton";
import "@/components/story/volumes.css";
import { Skel, SkelRegion } from "@/components/skeleton/Skel";

/** Khớp ProfileScreen. */
export default function Loading() {
  return (
    <>
      <NavSkeleton withReadings active="home" />
      <main className="pg">
        <SkelRegion label="Đang tải hồ sơ">
          <header className="pg-head"><Skel w="min(60%, 340px)" h={46} r={10} /><Skel w="min(80%, 420px)" h={20} /></header>
          <div className="vols-box"><div className="vols">
            {["tuvi", "hoangdao", "thanso", "canxuong", "caoly"].map((k) => <div key={k} className="vol" data-vol={k} data-open={k === "tuvi"} />)}
          </div></div>
        </SkelRegion>
      </main>
    </>
  );
}
