import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { COOKIE_POLICY } from "@/lib/legal/cookies";
import { legal } from "@/lib/site";

export const metadata: Metadata = {
  title: COOKIE_POLICY.title,
  description: COOKIE_POLICY.summary,
  alternates: { canonical: COOKIE_POLICY.path },
};

export default function CookiesPage() {
  return <LegalPage doc={COOKIE_POLICY} related={{ label: "Privacy Policy", href: legal.privacy }} />;
}
