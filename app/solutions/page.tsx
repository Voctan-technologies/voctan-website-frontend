import type { Metadata } from "next";
import { PageTone } from "@/components/motion/PageTone";
import { Reveals } from "@/components/motion/Reveals";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";
import { HowItWorks } from "@/components/solutions/HowItWorks";
import { Industries } from "@/components/solutions/Industries";
import { PageHero } from "@/components/solutions/PageHero";
import { Products } from "@/components/solutions/Products";
import { StudioDemo } from "@/components/solutions/StudioDemo";
import "@/components/solutions/solutions.css";

export const metadata: Metadata = {
  title: "Solutions: how it works, products and industries",
  description:
    "The product at work, how Voctan turns one recording into nine Indian languages and English in the speaker's own voice, the three ways to use it, and the classrooms, arenas and studios it is made for.",
  alternates: { canonical: "/solutions" },
};

/*
  The Solutions page, in the order people ask: what it looks like, how it works, which product, and
  who it is for. The page turns charcoal for How it works. The wheel comes and goes with it, and
  rises again under the industries.
*/
export default function SolutionsPage() {
  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />
      <PageTone zone="how" />

      <main className="relative z-10">
        <PageHero />
        <StudioDemo />
        <HowItWorks />
        <Products />
        <Industries />
      </main>
      <Footer />

      <VoiceRing />
      <Reveals />
    </>
  );
}
