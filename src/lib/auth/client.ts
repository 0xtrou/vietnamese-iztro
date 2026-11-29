"use client";

import { createAuthClient } from "better-auth/react";
import { emailOTPClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";

/** Browser-side Better Auth client. Same-origin → không cần baseURL. */
export const authClient = createAuthClient({
  plugins: [emailOTPClient(), passkeyClient()],
});
