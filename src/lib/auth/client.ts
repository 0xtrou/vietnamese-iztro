"use client";

import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";
import { withBase } from "@/lib/base-path";

/** Browser-side Better Auth client. Same-origin → không cần baseURL; basePath gồm cả basePath của app (/iztro). */
export const authClient = createAuthClient({
  basePath: withBase("/api/auth"),
  plugins: [emailOTPClient(), passkeyClient()],
});
