"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { signInHref } from "@/lib/auth/next-path";

/** Link "Đăng nhập" quay lại đúng trang hiện tại — chỉ hiện khi chưa đăng nhập. */
export function SignInHint({ text = "Nếu đây là lá số của bạn, hãy đăng nhập để đọc." }: { text?: string }) {
  const { data: session, isPending } = authClient.useSession();
  const pathname = usePathname();
  if (isPending || session?.user) return null;
  return (
    <>
      {" "}
      <Link
        href={signInHref(pathname + (typeof window !== "undefined" ? window.location.search : ""))}
        style={{ color: "var(--accent)", textDecoration: "underline", fontStyle: "normal" }}
      >
        {text}
      </Link>
    </>
  );
}
