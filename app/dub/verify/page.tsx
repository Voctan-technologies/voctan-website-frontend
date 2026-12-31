import type { Metadata } from "next";
import { AuthFrame } from "@/components/dub/auth/AuthFrame";
import { VerifyEmail } from "@/components/dub/auth/VerifyEmail";

export const metadata: Metadata = {
  title: "Confirm your email",
  description: "Confirm the email of your Voctan account.",
  robots: { index: false, follow: false },
};

/* Opened from the sign-up email, as /dub/verify#token=… */
export default function VerifyPage() {
  return (
    <AuthFrame>
      <VerifyEmail />
    </AuthFrame>
  );
}
