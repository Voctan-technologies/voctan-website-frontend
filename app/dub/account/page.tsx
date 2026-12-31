import type { Metadata } from "next";
import { AccountPage } from "@/components/dub/AccountPage";
import { AppShell } from "@/components/dub/AppShell";
import { WorkPage } from "@/components/dub/WorkPage";

export const metadata: Metadata = {
  title: "Your account",
  description: "Your plan, credits and password.",
  robots: { index: false, follow: false },
};

/* My details, my password, and leaving: log out everywhere or delete the account. */
export default function DubAccountPage() {
  return (
    <AppShell>
      <WorkPage>
        <AccountPage />
      </WorkPage>
    </AppShell>
  );
}
