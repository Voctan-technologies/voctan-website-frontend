import type { Metadata } from "next";
import { Features } from "@/components/industries/Features";
import { HowItWorks } from "@/components/industries/HowItWorks";
import { PageHero } from "@/components/industries/PageHero";
import { Products } from "@/components/industries/Products";
import { UseCases } from "@/components/industries/UseCases";
import { PageTone } from "@/components/motion/PageTone";
import { Reveals } from "@/components/motion/Reveals";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: "How it works, products and industries",
  description:
    "How Voctan turns one recording into ten Indian languages in the speaker's own voice, the three products built on it, and the classrooms, arenas and studios it is made for.",
  alternates: { canonical: "/industries" },
};

/*
  The same single moving ring as the home page, on a longer journey: it lights
  every language at the top, becomes the engine while the page turns charcoal
  for How it works, names each product, and opens up behind the industries.
*/
export default function IndustriesPage() {
  return (
    <>
      <div aria-hidden className="top-wash soft-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />
      <div aria-hidden className="frame-lines pointer-events-none absolute top-0 left-0 h-[100svh] w-[55%]" />
      <PageTone zone="how" />
      <PageTone zone="features" />

      <main className="relative z-10">
        <PageHero />
        <HowItWorks />
        <Products />
        <Features />
        <UseCases />
      </main>
      <Footer />

      <VoiceRing />
      <Reveals />
    </>
  );
}
