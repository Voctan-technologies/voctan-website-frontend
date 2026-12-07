import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { PRIVACY_POLICY } from "@/lib/legal/privacy";
import { legal } from "@/lib/site";

export const metadata: Metadata = {
  title: PRIVACY_POLICY.title,
  description: PRIVACY_POLICY.summary,
  alternates: { canonical: PRIVACY_POLICY.path },
};

export default function PrivacyPage() {
  return <LegalPage doc={PRIVACY_POLICY} related={{ label: "Cookie Policy", href: legal.cookies }} />;
}
