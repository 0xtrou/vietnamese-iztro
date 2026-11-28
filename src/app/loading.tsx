import { cookies } from "next/headers";
import { HomeSkeleton } from "@/components/skeleton/HomeSkeleton";

export default function Loading() {
  // Đoán đã đăng nhập từ sự hiện diện của cookie phiên (không chạm DB) để skeleton chọn đúng bố cục.
  const signedIn = cookies().getAll().some((c) => c.name.includes("session_token"));
  return <HomeSkeleton signedIn={signedIn} />;
}
