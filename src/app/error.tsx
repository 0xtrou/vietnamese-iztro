"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/StatusPage";

/** Lỗi không lường trước trong một trang (server hoặc client). Không lộ chi tiết lỗi ra UI. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[page error]", error.digest ?? "", error.message);
  }, [error]);
  return (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <StatusPage
        code={500}
        actions={[
          { label: "Thử lại", onClick: reset, primary: true },
          { label: "Về trang chủ", href: "/" },
        ]}
        detail={error.digest ? `Mã lỗi: ${error.digest}` : undefined}
      />
    </>
  );
}
