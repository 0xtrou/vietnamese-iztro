import { setHiddenResponse } from "@/lib/server/chart-hidden-api";

export const dynamic = "force-dynamic";

/** Ẩn lá số (chủ, cookie phiên). Xem src/lib/server/chart-hidden-api.ts. */
export function POST(req: Request, { params }: { params: { id: string } }) {
  return setHiddenResponse(req, params.id, true);
}
