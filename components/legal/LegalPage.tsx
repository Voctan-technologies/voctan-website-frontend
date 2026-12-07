import { ArrowRight, Download, Mail } from "lucide-react";
import { Reveals } from "@/components/motion/Reveals";
import { Footer } from "@/components/site/Footer";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import type { LegalDoc } from "@/lib/legal/types";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";
import { LegalToc } from "./LegalToc";
import { Block } from "./Prose";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A policy, laid out to be read: the title and its facts, a contents list
 * that follows you, the numbered sections, and a way to ask about it.
 * The ring stays away; these pages are for reading.
 */
export function LegalPage({ doc, related }: { doc: LegalDoc; related: { label: string; href: string } }) {
  const facts = [
    { k: "Last updated", v: doc.updated },
    { k: "Governing jurisdiction", v: "India" },
    {
      k: "Contact",
      v: (
        <a
          href={`mailto:${site.email}`}
          className="underline decoration-ink/25 underline-offset-[3px] hover:decoration-ink"
        >
          {site.email}
        </a>
      ),
    },
  ];

  return (
    <>
      <div aria-hidden className="top-wash pointer-events-none absolute inset-x-0 top-0 h-[80svh]" />
      <div aria-hidden className="frame-lines pointer-events-none absolute top-0 left-0 h-[70svh] w-[55%]" />

      <main className="relative z-10">
        <section id="top" className="px-5 pt-36 pb-14 sm:px-10 lg:px-14 lg:pt-44 lg:pb-20">
          <div className="mx-auto max-w-[1240px]">
            <Title as="h1" lines={[doc.title]} className="text-[clamp(2.6rem,7vw,5.6rem)] text-ink" />
            <p data-reveal className="mt-6 max-w-[560px] text-[1.08rem] leading-relaxed text-pretty text-ink-soft">
              {doc.summary}
            </p>

            <dl data-reveal className="mt-10 flex flex-wrap gap-x-12 gap-y-5 border-t border-ink/10 pt-6">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="eyebrow text-faint">{f.k}</dt>
                  <dd className="mt-1.5 text-[0.98rem] text-ink">{f.v}</dd>
                </div>
              ))}
            </dl>

            <div data-reveal className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={doc.pdf}
                download
                className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-[0.92rem] font-medium text-ink transition-colors hover:bg-ink/5"
              >
                <Download aria-hidden className="size-4" />
                Download PDF
              </a>
              <SiteLink
                href={related.href}
                className="group inline-flex h-11 items-center gap-2 rounded-full px-4 text-[0.92rem] font-medium text-ink-soft transition-colors hover:text-ink"
              >
                Read the {related.label}
                <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
              </SiteLink>
            </div>
          </div>
        </section>

        <div className="px-5 pb-28 sm:px-10 lg:px-14">
          <div className="mx-auto grid max-w-[1240px] gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-20">
            <LegalToc items={doc.sections.map(({ id, title }) => ({ id, title }))} />

            <article className="max-w-[780px] min-w-0 text-[1.02rem]">
              {doc.intro.length ? (
                <div className="space-y-6">
                  {doc.intro.map((b, i) => (
                    <Block key={i} block={b} />
                  ))}
                </div>
              ) : null}

              {doc.sections.map((s, i) => (
                <section
                  key={s.id}
                  id={s.id}
                  aria-labelledby={`${s.id}-title`}
                  className={cn(
                    "scroll-mt-28",
                    (i > 0 || doc.intro.length > 0) && "mt-14 border-t border-ink/10 pt-10",
                  )}
                >
                  <h2 id={`${s.id}-title`} className="flex items-baseline gap-4">
                    <span aria-hidden className="w-7 flex-none font-mono text-xs tracking-[0.14em] text-violet-600">
                      {pad(i + 1)}
                    </span>
                    <span className="h-display text-[clamp(1.3rem,2.3vw,1.75rem)] leading-[1.15] text-ink">
                      {s.title}
                    </span>
                  </h2>
                  <div className="mt-6 space-y-5 sm:pl-11">
                    {s.blocks.map((b, j) => (
                      <Block key={j} block={b} />
                    ))}
                  </div>
                </section>
              ))}

              <div className="mt-16 flex flex-col gap-6 rounded-[28px] border border-white bg-white/80 p-6 shadow-soft backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <p className="h-display text-[1.35rem] text-ink">Questions about this policy?</p>
                  <p className="mt-2 max-w-sm leading-relaxed text-muted">
                    Write to us. Grievances and data requests are acknowledged within 48 to 72 hours.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <ButtonLink href="/contact" arrow>
                    Contact us
                  </ButtonLink>
                  <a
                    href={`mailto:${site.email}`}
                    aria-label={`Email ${site.email}`}
                    className="grid size-12 place-items-center rounded-full border border-ink/15 text-ink transition-colors hover:bg-ink/5"
                  >
                    <Mail aria-hidden className="size-4.5" />
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>
      <Footer closing={false} />
      <Reveals />
    </>
  );
}
