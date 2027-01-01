import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/dub/AppShell";
import { DubHome } from "@/components/dub/DubHome";

export const metadata: Metadata = {
  title: "My dubs",
  description: "Upload a video and dub it into Indian languages in the speaker's own voice.",
  // the product page, not marketing: keep it out of search until it is live
  robots: { index: false, follow: false },
};

/*
  The dub app's home: My dubs, with a new dub on top; ?id= opens one dub in the
  editor. Its own frame (sidebar, no marketing nav or footer) so it reads as the
  product. It needs a signed-in account (the frame sends visitors to /dub/login)
  and talks to the Voctan API through lib/api.ts.
*/
export default function DubPage() {
  return (
    <AppShell>
      <Suspense>
        <DubHome />
      </Suspense>
    </AppShell>
  );
}
