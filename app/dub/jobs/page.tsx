import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/dub/AppShell";
import { JobsPage } from "@/components/dub/JobsPage";

export const metadata: Metadata = {
  title: "My dubs",
  description: "Your dubs: progress, the dubbed videos and their subtitles.",
  robots: { index: false, follow: false },
};

/* The list of dubs; with ?id= it opens one of them, live. */
export default function DubJobsPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <Suspense>
          <JobsPage />
        </Suspense>
      </main>
    </AppShell>
  );
}
