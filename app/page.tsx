import type { Metadata } from "next";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { IndustriesTeaser } from "@/components/home/IndustriesTeaser";
import { Journey } from "@/components/home/Journey";
import { ProductsTeaser } from "@/components/home/ProductsTeaser";
import { StudioDemo } from "@/components/home/StudioDemo";
import { Trust } from "@/components/home/Trust";
import { Reveals } from "@/components/motion/Reveals";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";
import { site } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Tells search engines who runs the site, so a search for "Voctan" can show the name and logo. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, logo: `${site.url}/icon.png`, email: site.email, description: site.description },
    { "@type": "WebSite", "@id": `${site.url}/#site`, name: site.name, url: site.url, publisher: { "@id": `${site.url}/#org` } },
  ],
};

/*
  One page, one background, one moving object. The voice ring starts as the
  dial in the hero's corner and travels from section to section; each section
  says where it wants the ring (`ring` / data-ring) and reveals its content
  around it.
*/
export default function Home() {
  return (
    <>
      <div aria-hidden className="top-wash soft-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />

      <main className="relative z-10">
        <Hero />
        <StudioDemo />
        <Journey />
        <ProductsTeaser />
        <IndustriesTeaser />
        <Trust />
        <Faq />
      </main>
      <Footer />

      <VoiceRing />
      <Reveals />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
