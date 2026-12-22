import type { ReactNode } from "react";
import { IconBook, IconClock, IconCouple, IconFrame, IconInfo, IconNumber, IconPen, IconScale, IconStar, IconTuVi, IconUser, IconZodiac } from "./icons";

export type FeatureKey = "tuvi" | "canxuong" | "caoly" | "hoangdao" | "thanso";
type Item = [hash: string, icon: ReactNode, label: string];

/** Mục trong menu con của hồ sơ trẻ em: trang chỉ còn những phần này (ADR 0019). */
const CHILD_ITEMS: Record<string, string | null> = { "can-luong": null, "ghep-tuoi": "Vì sao chưa ghép", "ban-do-sao": null, "doi-song": "Đọc cho trẻ", "gio-sinh": null, "cach-tinh": null };
export const itemsFor = ({ key, items = [] }: { key: FeatureKey; items?: Item[] }, child: boolean): Item[] =>
  !child ? items : items.filter(([hash]) => hash in CHILD_ITEMS && (key !== "caoly" || hash === "ghep-tuoi")).map(([hash, icon, label]) => [hash, icon, CHILD_ITEMS[hash] ?? label]);

/** Các bộ môn trên thanh nav của hồ sơ. `path`: trang của bộ môn; `items`: mục trong menu con, là neo trên trang ấy. Menu Tử Vi dựng riêng ở ReadingsBar. */
export const FEATURES: { key: FeatureKey; label: string; icon: ReactNode; desc: string; path?: string; items?: Item[] }[] = [
  { key: "tuvi", label: "Lá số Tử Vi", icon: <IconTuVi />, desc: "Mười hai cung là mười hai mặt của đời sống, từ nội tâm, công việc đến gia đình." },
  {
    key: "canxuong", label: "Cân xương", icon: <IconScale size={18} />, path: "can-xuong",
    desc: "Năm, tháng, ngày, giờ âm lịch đều có cân lượng. Cộng lại, người xưa có một bài ca đi cùng.",
    items: [
      ["can-luong", <IconScale key="i" size={18} />, "Cân lượng"],
      ["bai-ca", <IconPen key="i" />, "Bài ca"],
      ["doc-hom-nay", <IconBook key="i" />, "Đọc cho hôm nay"],
      ["cach-tinh", <IconInfo key="i" size={18} />, "Cách tính"],
    ],
  },
  {
    key: "caoly", label: "Cao Ly Đầu Hình", icon: <IconCouple />, path: "cao-ly",
    desc: "Can năm sinh của người nam đặt cạnh chi năm sinh của người nữ, theo lối cổ nói về duyên đôi lứa.",
    items: [
      ["ghep-tuoi", <IconCouple key="i" />, "Ghép tuổi hai người"],
      ["loi-co", <IconPen key="i" />, "Lời cổ của cặp này"],
      ["doi-song", <IconBook key="i" />, "Trong đời sống"],
      ["doc-hom-nay", <IconUser key="i" />, "Bảng năm ô"],
      ["bang-can-chi", <IconFrame key="i" />, "Bảng can chi đầy đủ"],
      ["cach-tinh", <IconInfo key="i" size={18} />, "Cách tính"],
    ],
  },
  {
    key: "hoangdao", label: "Lá số Hoàng Đạo", icon: <IconZodiac />, path: "hoang-dao",
    desc: "Bầu trời lúc bạn chào đời: Mặt Trời, Mặt Trăng và các hành tinh đang đứng ở đâu.",
    items: [
      ["ban-do-sao", <IconZodiac key="i" />, "Bản đồ sao"],
      ["ba-diem-chinh", <IconUser key="i" />, "Mặt Trời, Mặt Trăng, cung Mọc"],
      ["doi-song", <IconBook key="i" />, "Trong đời sống"],
      ["hanh-tinh", <IconStar key="i" />, "Mười hành tinh"],
      ["giao-diem", <IconPen key="i" />, "La Hầu, Kế Đô"],
      ["muoi-hai-nha", <IconFrame key="i" />, "Mười hai nhà"],
      ["goc-chieu", <IconBook key="i" />, "Góc chiếu giữa các hành tinh"],
      ["gio-sinh", <IconClock key="i" />, "Giờ và nơi sinh"],
      ["cach-tinh", <IconInfo key="i" size={18} />, "Cách tính"],
    ],
  },
  {
    key: "thanso", label: "Thần số học", icon: <IconNumber />, path: "than-so",
    desc: "Ngày sinh và họ tên quy ra số: đường đời, sứ mệnh, linh hồn, từng năm và từng tháng.",
    items: [
      ["tong-hop", <IconFrame key="i" />, "Các chỉ số"],
      ["doi-song", <IconBook key="i" />, "Trong đời sống"],
      ["duong-doi", <IconNumber key="i" />, "Đường đời"],
      ["chu-ky", <IconFrame key="i" />, "Chu kỳ vận số"],
      ["nam-thang", <IconClock key="i" />, "Năm và tháng cá nhân"],
      ["kim-tu-thap", <IconStar key="i" />, "Ba chu kỳ và bốn đỉnh cao"],
      ["su-menh", <IconUser key="i" />, "Sứ mệnh"],
      ["nang-luc", <IconPen key="i" />, "Năng lực"],
      ["cach-tinh", <IconInfo key="i" size={18} />, "Cách tính"],
    ],
  },
];
