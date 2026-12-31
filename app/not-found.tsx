import type { Metadata } from "next";
import { LostPage } from "@/components/site/FallingO";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Every address that leads nowhere: the O falls out of VOCTAN, bounces and rolls away, and comes back when Go home is
 * pointed at (picked on 31 December, Projects/voctan-experiment, X2). A short title and one way home.
 */
export default function NotFound() {
  return (
    <main className="gutter grid min-h-dvh place-items-center pt-28 pb-16">
      <LostPage />
    </main>
  );
}
