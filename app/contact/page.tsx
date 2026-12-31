import { Mail } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactTerraces } from "@/components/contact/ContactTerraces";
import { Reveals } from "@/components/motion/Reveals";
import { Footer } from "@/components/site/Footer";
import { SocialSign } from "@/components/site/Socials";
import { Title } from "@/components/ui/Section";
import { site, socials } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Write to Voctan about early access, a privacy request or anything else, at ${site.email}.`,
  alternates: { canonical: "/contact" },
};

/** One way to reach us: its sign on a dark tile, and the address or name beside it. */
function Way({ href, sign, label, children }: { href: string; sign: ReactNode; label?: string; children: ReactNode }) {
  const isOutside = href.startsWith("http");
  return (
    <li>
      <a
        href={href}
        {...(isOutside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="group inline-flex items-center gap-3.5 text-ink"
      >
        <span className="charcoal grid size-11 flex-none place-items-center rounded-2xl fill-white">{sign}</span>
        <span className="font-medium underline decoration-ink/20 underline-offset-4 transition-colors group-hover:decoration-ink">
          {label ? <span className="sr-only">{label}</span> : null}{" "}
          {children}
          {isOutside ? <span className="sr-only">, opens in a new tab</span> : null}
        </span>
      </a>
    </li>
  );
}

/*
  No wheel on this page: the white levels of the home statement rise from the top-left corner, and the words stand on the
  solid one (ContactTerraces sizes them from the words). The column does not stay on screen while the form scrolls, so the
  words never slide across an edge. Under the words: our address and our pages elsewhere, four rows of one kind.
*/
export default function ContactPage() {
  return (
    <>
      <ContactTerraces />

      <main className="relative z-10">
        <section
          id="top"
          className="gutter pt-32 section-b lg:pt-36"
        >
          <div className="mx-auto grid max-w-page grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,35rem)] lg:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,43rem)] xl:gap-12">
            <div data-terrace-words className="lg:self-start">
              <Title as="h1" lines={["Let’s connect."]} className="text-hero text-ink" />
              <p data-reveal className="mt-5 max-w-[26.25rem] text-intro text-pretty text-ink-soft">
                Early access, a privacy request or a question. We reply by email.
              </p>
              <ul data-reveal className="mt-9 grid w-fit gap-x-8 gap-y-3.5 sm:max-lg:grid-cols-2 lg:mt-11">
                <Way href={`mailto:${site.email}`} sign={<Mail aria-hidden className="size-5 fill-none" />}>
                  {site.email}
                </Way>
                {socials.map((s) => (
                  <Way
                    key={s.id}
                    href={s.href}
                    label={`Voctan on ${s.name}:`}
                    sign={<SocialSign id={s.id} className="size-[1.1rem]" />}
                  >
                    {s.handle}
                  </Way>
                ))}
              </ul>
            </div>

            <div data-reveal data-terrace-beside>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>
      <Footer closing={false} />

      <Reveals />
    </>
  );
}
