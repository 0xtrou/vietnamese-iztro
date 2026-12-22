import { MapSkeleton } from "@/components/skeleton/MapSkeleton";

// Hiện ngay khi điều hướng tới trang Lá số, trong lúc server lấy dữ liệu lá số.
export default function Loading() {
  return <MapSkeleton />;
}
