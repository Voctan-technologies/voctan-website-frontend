import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPage } from "@/components/dub/AdminPage";
import { AppShell } from "@/components/dub/AppShell";

export const metadata: Metadata = {
  title: "Admin",
  description: "Add testers, give credits, manage sign-ins and follow every dub.",
  robots: { index: false, follow: false },
};

/* Accounts, credits and every dub; the API serves this data to admins only. ?tab=dubs opens the dubs. */
export default function DubAdminPage() {
  return (
    <AppShell>
      <main className="mx-auto max-w-[1200px] px-4 pt-8 pb-24 sm:px-8 lg:px-10 lg:pt-10">
        <Suspense>
          <AdminPage />
        </Suspense>
      </main>
    </AppShell>
  );
}
