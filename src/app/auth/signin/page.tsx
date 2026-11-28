import { isGoogleEnabled } from "@/lib/auth/server";
import { SignInForm } from "./SignInForm";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return <SignInForm googleEnabled={isGoogleEnabled()} />;
}
