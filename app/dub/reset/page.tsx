import type { Metadata } from "next";
import { AuthFrame } from "@/components/dub/auth/AuthFrame";
import { ResetForm } from "@/components/dub/auth/ResetForm";

export const metadata: Metadata = {
  title: "New password",
  description: "Set a new password for your Voctan account.",
  robots: { index: false, follow: false },
};

/* Opened from the password email, as /dub/reset#token=… */
export default function ResetPage() {
  return (
    <AuthFrame>
      <ResetForm />
    </AuthFrame>
  );
}
