import type { Metadata } from "next";
import { AuthFrame } from "@/components/dub/auth/AuthFrame";
import { ForgotForm } from "@/components/dub/auth/ForgotForm";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Get a link to set a new password for your Voctan account.",
  robots: { index: false, follow: false },
};

/* Asks for the email that gets the link to /dub/reset. */
export default function ForgotPage() {
  return (
    <AuthFrame>
      <ForgotForm />
    </AuthFrame>
  );
}
