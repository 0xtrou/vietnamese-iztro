import { cookies } from "next/headers";
import { HomeSkeleton } from "@/components/skeleton/HomeSkeleton";

export default function Loading() {
  // Đoán đã đăng nhập từ sự hiện diện của cookie phiên (không chạm DB) để skeleton hiện đúng nút trên thanh.
  const signedIn = cookies().getAll().some((c) => c.name.includes("session_token"));
  return <HomeSkeleton landing signedIn={signedIn} />;
}
