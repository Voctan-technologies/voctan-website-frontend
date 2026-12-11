import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/dub/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the Voctan dubbing workspace.",
  robots: { index: false, follow: false },
};

/* Sign in to the workspace, then back to the page that asked (?next=). */
export default function LoginPage() {
  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[80svh]" />
      <div className="relative">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </>
  );
}
