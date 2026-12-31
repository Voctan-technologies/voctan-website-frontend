import type { Metadata } from "next";
import { Reveals } from "@/components/motion/Reveals";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Pricing } from "@/components/pricing/Pricing";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Voctan's plans, priced by the dubbed minute: a free start, three monthly or yearly plans compared side by side, and Enterprise for teams.",
  alternates: { canonical: "/pricing" },
};

/** The plans, compared, and the one that fits. The wheel hangs over the title and comes back to do the sum. */
export default function PricingPage() {
  return (
    <>
      <main className="relative z-10">
        <Pricing />
      </main>
      <Footer />

      <VoiceRing />
      <Reveals />
    </>
  );
}
