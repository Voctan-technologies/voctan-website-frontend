import type { Metadata } from "next";
import { AuthFrame } from "@/components/dub/auth/AuthFrame";
import { LoginForm } from "@/components/dub/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Voctan dubbing workspace.",
  robots: { index: false, follow: false },
};

/* Sign in to the workspace, then back to the page that asked (?next=). */
export default function LoginPage() {
  return (
    <AuthFrame>
      <LoginForm />
    </AuthFrame>
  );
}
