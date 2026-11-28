"use client";

import { authClient } from "@/lib/auth/client";
import { signInHref } from "@/lib/auth/next-path";

/** Link "Đăng nhập" quay lại đúng trang hiện tại — chỉ hiện khi chưa đăng nhập. */
export function SignInHint({ text = "Nếu đây là lá số của bạn, hãy đăng nhập để đọc." }: { text?: string }) {
  const { data: session, isPending } = authClient.useSession();
  if (isPending || session?.user) return null;
  return (
    <>
      {" "}
      <a
        href="/auth/signin"
        onClick={(e) => {
          e.preventDefault();
          window.location.href = signInHref(window.location.pathname + window.location.search);
        }}
        style={{ color: "var(--accent)", textDecoration: "underline", fontStyle: "normal" }}
      >
        {text}
      </a>
    </>
  );
}
