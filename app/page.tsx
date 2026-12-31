import type { Metadata } from "next";
import { EchoRings } from "@/components/home/EchoRings";
import { Faq } from "@/components/home/Faq";
import { Hero } from "@/components/home/Hero";
import { Journey } from "@/components/home/Journey";
import { Results } from "@/components/home/Results";
import { Rooms } from "@/components/home/Rooms";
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
    {
      "@type": "Organization",
      "@id": `${site.url}/#org`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon.png`,
      email: site.email,
      description: site.description,
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#site`,
      name: site.name,
      url: site.url,
      publisher: { "@id": `${site.url}/#org` },
    },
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
      {/* no z-index on <main>: the rings go under the voice ring, everything else over it */}
      <main className="relative">
        <div className="relative">
          {/* they stand still like the voice ring while the page moves, and end with the results */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <EchoRings />
            <div className="absolute inset-x-0 bottom-0 h-[26rem] bg-linear-to-b from-page/0 to-page" />
          </div>
          <div className="relative z-10">
            <Hero />
            <Results />
          </div>
        </div>
        <div className="relative z-10">
          <Journey />
          <Rooms />
          <Trust />
          <Faq />
        </div>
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
