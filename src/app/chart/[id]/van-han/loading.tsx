import { VanHanSkeleton } from "@/components/skeleton/VanHanSkeleton";

// Hiện ngay khi điều hướng tới trang Vận hạn, trong lúc server lấy dữ liệu lá số.
export default function Loading() {
  return <VanHanSkeleton />;
}
