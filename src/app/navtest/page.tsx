import { AppNav } from "@/components/nav/AppNav";
export default function P() {
  return (
    <div style={{ minHeight: "100vh" }}>
      <AppNav
        chart={{ id: "00000000-0000-0000-0000-000000000000", name: "Lá số mẫu có tên rất dài để thử cắt chữ", subtitle: "Ất Hợi" }}
        active="map"
        isOwner
        input={{ name: "Lá số mẫu", gender: "male", calendar: "solar", date: "1995-3-4", timeIndex: 3 } as never}
        subBar={<div style={{ padding: 12, borderBottom: "1px solid var(--line)" }}>subbar</div>}
      />
      <p style={{ padding: 20 }}>Nội dung</p>
    </div>
  );
}
