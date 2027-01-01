import type { Metadata } from "next";
import { AppShell } from "@/components/dub/AppShell";
import { GlossaryPage } from "@/components/dub/GlossaryPage";
import { WorkPage } from "@/components/dub/WorkPage";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Words that are never translated in your dubs.",
  robots: { index: false, follow: false },
};

/* The saved words every dub keeps as they are. */
export default function DubGlossaryPage() {
  return (
    <AppShell>
      <WorkPage>
        <GlossaryPage />
      </WorkPage>
    </AppShell>
  );
}
