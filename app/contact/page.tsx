import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { Reveals } from "@/components/motion/Reveals";
import { ringData } from "@/components/motion/ringBus";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";
import { Title } from "@/components/ui/Section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Write to Voctan about early access, a privacy request or anything else, at ${site.email}.`,
  alternates: { canonical: "/contact" },
};

/*
  The same ring as the other pages waits in the top corner. The languages
  you pick in the form light up on it; it fades as the footer arrives.
*/
export default function ContactPage() {
  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[110svh]" />
      <div aria-hidden className="frame-lines pointer-events-none absolute top-0 left-0 h-[100svh] w-[55%]" />

      <main className="relative z-10">
        <section
          id="top"
          {...ringData({ at: "x:.83 y:.03 r:.48 rot:0 c:0", m: "x:.94 y:-.02 r:.44 c:0 o:.7", lit: "all" })}
          className="px-5 pt-32 pb-24 sm:px-10 lg:px-14 lg:pt-40 lg:pb-32"
        >
          <div className="mx-auto grid max-w-[1240px] items-start gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,580px)] lg:gap-20">
            <div className="lg:sticky lg:top-32">
              <Title as="h1" lines={["Let’s connect."]} className="text-[clamp(2.8rem,7vw,6rem)] text-ink" />
              <p data-reveal className="mt-6 max-w-[420px] text-[1.08rem] leading-relaxed text-pretty text-ink-soft">
                Early access, a privacy request or a question. We reply by email.
              </p>
              <a
                data-reveal
                href={`mailto:${site.email}`}
                className="group mt-8 inline-flex items-center gap-3 text-ink"
              >
                <span className="charcoal grid size-11 place-items-center rounded-2xl">
                  <Mail aria-hidden className="size-5" />
                </span>
                <span className="font-medium underline decoration-ink/20 underline-offset-4 transition-colors group-hover:decoration-ink">
                  {site.email}
                </span>
              </a>
            </div>

            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <Footer closing={false} />

      <VoiceRing />
      <Reveals />
    </>
  );
}
