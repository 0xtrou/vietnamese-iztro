import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { signInHref } from "@/lib/auth/next-path";
import { getAccountOverview } from "@/lib/actions/account";
import { AccountScreen } from "@/components/account/AccountScreen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Đăng nhập · Tài khoản", robots: { index: false, follow: false } };

export default async function Page() {
  await requireUser("/dashboard/tai-khoan/dang-nhap");
  const data = await getAccountOverview();
  if ("error" in data) redirect(`${signInHref("/dashboard/tai-khoan/dang-nhap")}&reason=expired`);
  return <AccountScreen initial={data} tab="signin" />;
}
