import type { Metadata } from "next";
import { AuthFrame } from "@/components/dub/auth/AuthFrame";
import { SignupForm } from "@/components/dub/auth/SignupForm";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a Voctan account to dub your videos.",
  robots: { index: false, follow: false },
};

/* Make an account. While sign-up is closed it points to early access instead. */
export default function SignupPage() {
  return (
    <AuthFrame>
      <SignupForm />
    </AuthFrame>
  );
}
