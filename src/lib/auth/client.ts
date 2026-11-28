"use client";

import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";

/** Browser-side Better Auth client. Same-origin → không cần baseURL. */
export const authClient = createAuthClient({
  plugins: [magicLinkClient()],
});
