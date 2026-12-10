import type { Metadata } from "next";
import { AppShell } from "@/components/dub/AppShell";
import { DubWorkspace } from "@/components/dub/DubWorkspace";

export const metadata: Metadata = {
  title: "New dub",
  description: "Upload a video and dub it into Indian languages in the speaker's own voice.",
  // the product page, not marketing: keep it out of search until it is live
  robots: { index: false, follow: false },
};

/*
  The workspace for dubbing a video. Its own frame (sidebar, no marketing nav
  or footer) so it reads as the product. The form talks to the dubbing service
  through lib/dub.ts, which runs a preview until the API is connected.
*/
export default function DubPage() {
  return (
    <AppShell>
      <DubWorkspace />
    </AppShell>
  );
}
