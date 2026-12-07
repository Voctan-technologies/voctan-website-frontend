import { ArrowUpRight } from "lucide-react";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { Block, SectionHead } from "@/components/ui/Section";
import { INDUSTRY_LIST } from "@/lib/industries";

/**
 * Who it is for. The ring opens up behind this section, very large and faint,
 * and the three cards float over it like glass.
 */
export function IndustriesTeaser() {
  return (
    <Block
      id="who"
      label="Industries"
      ring={{ at: "x:.5 y:.62 r:.95 rot:-330 c:0 o:.32 f:.7", m: "x:.5 y:.6 r:1 o:.22 c:0 f:.7", lit: "all" }}
    >
      <SectionHead
        lines={["Made for classrooms,", "arenas and studios."]}
        lead="Wherever one person speaks to many, Voctan lets them speak to everyone in their own language."
      />

      <ul className="mt-14 grid gap-4 md:grid-cols-3 lg:gap-5">
        {INDUSTRY_LIST.map((c, i) => (
          <li key={c.id} data-reveal>
            <SiteLink
              href="/industries#industries"
              className="group flex h-full flex-col rounded-[26px] border border-white bg-white/70 p-6 shadow-soft backdrop-blur-xl transition-colors duration-300 hover:bg-white sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="charcoal grid size-11 place-items-center rounded-2xl">
                  <c.icon aria-hidden className="size-5" />
                </span>
                <span className="font-mono text-xs tracking-[0.2em] text-faint">0{i + 1}</span>
              </div>
              <p className="eyebrow mt-10 text-faint">{c.who}</p>
              <h3 className="h-display mt-3 text-[1.55rem] leading-[1.05] text-ink">{c.title}</h3>
              <p className="mt-3 leading-relaxed text-pretty text-muted">{c.text}</p>
              <div className="mt-auto flex items-center justify-between gap-3 pt-8">
                <span className="flex flex-wrap gap-1.5">
                  {c.langs.map((l) => (
                    <span
                      key={l.code}
                      lang={l.code}
                      className="rounded-full bg-violet-50 px-2.5 py-1 text-[13px] font-medium text-violet-800"
                    >
                      {l.native}
                    </span>
                  ))}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-5 flex-none text-ink transition-transform duration-300 group-hover:rotate-45"
                />
              </div>
            </SiteLink>
          </li>
        ))}
      </ul>

      <div data-reveal className="mt-10 flex justify-center">
        <ButtonLink href="/industries" variant="ghost-dark">
          How Voctan works, product by product
        </ButtonLink>
      </div>
    </Block>
  );
}
