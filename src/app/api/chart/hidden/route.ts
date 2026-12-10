import { listHiddenResponse } from "@/lib/server/chart-hidden-api";

export const dynamic = "force-dynamic";

/** Lá số đã ẩn của chủ tài khoản (cookie phiên). Xem src/lib/server/chart-hidden-api.ts. */
export function GET(req: Request) {
  return listHiddenResponse(req);
}
