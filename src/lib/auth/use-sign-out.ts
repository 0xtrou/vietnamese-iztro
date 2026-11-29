"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "./client";

/** Đăng xuất bằng client-side routing: gọi API → về trang chủ (không tải lại trang) → làm mới dữ liệu server. */
export function useSignOut() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const signOut = useCallback(async () => {
    setPending(true);
    try {
      await authClient.signOut();
    } finally {
      router.replace("/");
      router.refresh();
      setPending(false);
    }
  }, [router]);
  return { signOut, pending };
}
