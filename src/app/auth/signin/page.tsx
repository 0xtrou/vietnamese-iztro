import { redirect } from "next/navigation";
import { getSessionUser, isGoogleEnabled } from "@/lib/auth/server";
import { safeNextPath } from "@/lib/auth/next-path";
import { SignInForm } from "./SignInForm";

export const dynamic = "force-dynamic";

export default async function SignInPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNextPath(searchParams.next);
  // Đã đăng nhập thì quay lại luôn trang định tới.
  if (await getSessionUser()) redirect(next);
  return <SignInForm googleEnabled={isGoogleEnabled()} next={next} />;
}
