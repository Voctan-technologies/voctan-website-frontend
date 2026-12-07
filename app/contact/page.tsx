import { Globe, Mail, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { Reveals } from "@/components/motion/Reveals";
import { ringData } from "@/components/motion/ringBus";
import { VoiceRing } from "@/components/motion/VoiceRing";
import { Footer } from "@/components/site/Footer";
import { SiteLink } from "@/components/site/Nav";
import { Title } from "@/components/ui/Section";
import { legal, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Write to Voctan about early access, a privacy request or anything else, at ${site.email}.`,
  alternates: { canonical: "/contact" },
};

const link = "text-ink underline decoration-ink/25 underline-offset-[3px] transition-colors hover:decoration-ink";

const WAYS = [
  {
    icon: Mail,
    title: "Email",
    text: (
      <>
        <a href={`mailto:${site.email}`} className={link}>
          {site.email}
        </a>{" "}
        works too, if you would rather write from your own inbox.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Privacy and data requests",
    text: (
      <>
        Access, correction, deletion, nomination or a grievance. Acknowledged within 48 to 72 hours, as the{" "}
        <SiteLink href={legal.privacy} className={link}>
          Privacy Policy
        </SiteLink>{" "}
        sets out.
      </>
    ),
  },
  {
    icon: Globe,
    title: "On the web",
    text: <>{site.domains.join(" and ")}</>,
  },
];

const NEXT = [
  { n: "01", title: "You write to us", text: "What you publish, who watches it, and the languages they speak." },
  { n: "02", title: "We dub it", text: "We send you a dub in your own voice, in the languages you asked for." },
  {
    n: "03",
    title: "You listen",
    text: "If it sounds like you, we talk about bringing your channel, course or stream.",
  },
];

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
          className="px-5 pt-32 pb-20 sm:px-10 lg:px-14 lg:pt-40 lg:pb-28"
        >
          <div className="mx-auto grid max-w-[1240px] items-start gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,580px)] lg:gap-20">
            <div className="lg:sticky lg:top-32">
              <Title as="h1" lines={["Let’s talk."]} className="text-[clamp(2.8rem,7vw,6rem)] text-ink" />
              <p data-reveal className="mt-6 max-w-[460px] text-[1.08rem] leading-relaxed text-pretty text-ink-soft">
                Ask for early access, send a privacy request, or just ask us something. Every message comes to the
                Voctan team.
              </p>

              <ul className="mt-10 max-w-[480px] space-y-6">
                {WAYS.map((w) => (
                  <li key={w.title} data-reveal className="flex gap-4">
                    <span className="charcoal grid size-11 flex-none place-items-center rounded-2xl">
                      <w.icon aria-hidden className="size-5" />
                    </span>
                    <div>
                      <h2 className="font-semibold tracking-[-0.01em] text-ink">{w.title}</h2>
                      <p className="mt-1 leading-relaxed text-pretty text-muted">{w.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </section>

        <section aria-labelledby="next-title" className="px-5 pb-28 sm:px-10 lg:px-14">
          <div className="mx-auto max-w-[1240px] border-t border-ink/10 pt-14">
            <Title
              id="next-title"
              lines={["What happens next."]}
              className="text-[clamp(1.9rem,3.6vw,3rem)] text-ink"
            />
            <ol className="mt-10 grid gap-4 md:grid-cols-3">
              {NEXT.map((s) => (
                <li
                  key={s.n}
                  data-reveal
                  className="rounded-[24px] border border-white bg-white/70 p-6 shadow-soft backdrop-blur-xl"
                >
                  <span className="font-mono text-xs tracking-[0.18em] text-violet-600">{s.n}</span>
                  <h3 className="h-display mt-4 text-[1.35rem] text-ink">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-pretty text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer closing={false} />

      <VoiceRing />
      <Reveals />
    </>
  );
}
