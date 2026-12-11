import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/dub/AppShell";
import { JobsPage } from "@/components/dub/JobsPage";
import { WorkPage } from "@/components/dub/WorkPage";

export const metadata: Metadata = {
  title: "My dubs",
  description: "Your dubs: progress, the dubbed videos and their subtitles.",
  robots: { index: false, follow: false },
};

/* The list of dubs; with ?id= it opens one of them, live, on its own page. */
export default function DubJobsPage() {
  return (
    <AppShell>
      <WorkPage>
        <Suspense>
          <JobsPage />
        </Suspense>
      </WorkPage>
    </AppShell>
  );
}
