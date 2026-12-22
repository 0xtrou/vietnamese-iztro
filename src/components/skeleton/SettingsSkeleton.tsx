import { Skel, SkelRegion } from "./Skel";
import { NavSkeleton } from "./NavSkeleton";

export type SettingsSkeletonPage = "lens" | "info" | "connect" | "journal";

/** Mỗi mục: tên bên trái, chiều cao các khối bên phải. Khớp ChartSettingsShell + LensSettings / ChartInfoSettings / ConnectSettings / JournalSettings. */
const PAGE: Record<SettingsSkeletonPage, { title: string; sub: string; rows: [string, number[]][] }> = {
  lens: {
    title: "Cách luận",
    sub: "Tầng luận và khung luận riêng cho hồ sơ này, áp dụng cho mọi luận giải của nó.",
    rows: [["Tầng luận", [104, 104, 104]], ["Khung luận", [150]], ["Đang chọn", [80]]],
  },
  info: {
    title: "Thông tin hồ sơ",
    sub: "Thông tin sinh dùng chung cho mọi bộ môn, cách an sao và ai được xem hồ sơ.",
    rows: [["Thông tin sinh", [74, 74, 74, 74]], ["Cách an sao", [96, 96, 96, 96, 96]]],
  },
  connect: {
    title: "Kết nối",
    sub: "Agent đọc và sửa hồ sơ này qua MCP.",
    rows: [["Quyền xem của agent", [150]], ["Lịch sử thay đổi", [150]]],
  },
  journal: {
    title: "Nhật ký",
    sub: "Ghi lại điều bạn quan sát được ở mình, rồi đọc lại sau vài tháng.",
    rows: [["Ghi mới", [74, 220]], ["Đã ghi", [150]]],
  },
};

export function SettingsSkeleton({ page, withNav = true }: { page: SettingsSkeletonPage; withNav?: boolean }) {
  const t = PAGE[page];
  return (
    <>
      {withNav && <NavSkeleton withReadings />}
      <main className="pg">
        <SkelRegion label={`Đang tải ${t.title.toLowerCase()}`}>
          <header className="pg-head">
            <h1>{t.title}</h1>
            <p>{t.sub}</p>
          </header>
          {t.rows.map(([title, blocks]) => (
            <section key={title} className="pg-row">
              <header><h2>{title}</h2><Skel w="80%" h={14} /></header>
              <div>{blocks.map((h, i) => <Skel key={i} h={h} r={14} />)}</div>
            </section>
          ))}
        </SkelRegion>
      </main>
    </>
  );
}
