import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { IndustriesTeaser } from "@/components/home/IndustriesTeaser";
import { Journey } from "@/components/home/Journey";
import { ProductsTeaser } from "@/components/home/ProductsTeaser";
import { Trust } from "@/components/home/Trust";
import { Reveals } from "@/components/motion/Reveals";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";

/*
  One page, one background, one moving object. The voice ring starts as the
  dial in the hero's corner and travels from section to section; each section
  says where it wants the ring (`ring` / data-ring) and reveals its content
  around it.
*/
export default function Home() {
  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />
      <div aria-hidden className="frame-lines pointer-events-none absolute top-0 left-0 h-[100svh] w-[55%]" />

      <main className="relative z-10">
        <Hero />
        <Journey />
        <ProductsTeaser />
        <IndustriesTeaser />
        <Trust />
        <Faq />
      </main>
      <Footer />

      <VoiceRing />
      <Reveals />
    </>
  );
}
