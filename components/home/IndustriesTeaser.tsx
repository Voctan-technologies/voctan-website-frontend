import type { CSSProperties } from "react";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { Block, SectionHead } from "@/components/ui/Section";
import { INDUSTRY_LIST, type Industry } from "@/lib/industries";

/** One voice shape, repeated on every language: the speaker stays the same. */
const WAVE = [0.45, 0.85, 0.6, 1, 0.55, 0.75, 0.4];

/** Where the three lines land: the middle of each language chip (26px chips, 8px apart). */
const LANDS = [0.14, 0.5, 0.86];

/**
 * The dark half of a card: the speaker on the left, one line to each
 * language on the right, every language carrying the same voice. The waves
 * start moving when the card is hovered.
 */
function Fanout({ c }: { c: Industry }) {
  return (
    <div className="charcoal relative overflow-hidden rounded-[20px] px-4 pt-4 pb-6 sm:px-5">
      {/* a soft violet light behind the speaker */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-10 -left-10 size-48 rounded-full bg-[radial-gradient(closest-side,rgb(136_141_218/0.32),transparent)] transition-opacity duration-500 group-hover:opacity-100 sm:opacity-70"
      />
      <p className="relative text-sm font-medium text-white/80">{c.who}</p>

      <div className="relative mt-6 grid grid-cols-[auto_minmax(24px,1fr)_auto] items-center">
        <span className="grid size-12 place-items-center rounded-full bg-white text-ink shadow-[0_0_0_6px_rgb(255_255_255/0.06),0_10px_24px_-8px_rgb(0_0_0/0.6)]">
          <c.icon aria-hidden className="size-5" />
        </span>

        <span aria-hidden className="relative self-stretch">
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {LANDS.map((y, i) => (
              <path
                key={i}
                d={`M0 50 C 45 50, 55 ${y * 100}, 100 ${y * 100}`}
                fill="none"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
                className="stroke-white/25"
              />
            ))}
          </svg>
        </span>

        <ul className="space-y-2">
          {c.langs.map((l) => (
            <li
              key={l.code}
              className="flex items-center justify-between gap-3 rounded-full bg-white/[0.07] py-1.5 pr-3 pl-3.5 ring-1 ring-white/15 backdrop-blur-md"
            >
              <span lang={l.code} className="text-sm leading-none font-medium text-white">
                {l.native}
              </span>
              <span aria-hidden className="flex h-3.5 items-center gap-[2px] text-violet-300">
                {WAVE.map((h, i) => (
                  <i
                    key={i}
                    className="eq-bar block w-[2px] rounded-full bg-current [animation-play-state:paused] group-hover:[animation-play-state:running]"
                    style={{ height: `${h * 100}%`, "--d": `${-i * 0.16}s` } as CSSProperties}
                  />
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Who it is for. The ring opens up behind this section, very large and faint,
 * and the three cards float over it like glass, each with a dark panel that
 * shows one speaker reaching three languages in the same voice.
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

      <ul className="mt-14 grid gap-4 lg:grid-cols-3 lg:gap-5">
        {INDUSTRY_LIST.map((c) => (
          <li key={c.id} data-reveal>
            <SiteLink
              href="/industries#industries"
              className="group flex h-full flex-col rounded-[26px] md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center border border-white bg-white/70 p-2.5 shadow-soft backdrop-blur-xl transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_1px_2px_rgb(23_22_28/0.05),0_24px_44px_-22px_rgb(40_40_70/0.35)]"
            >
              <Fanout c={c} />
              <div className="px-3.5 pt-6 pb-4 sm:px-4 md:max-lg:px-6 md:max-lg:py-4">
                <h3 className="h-display text-h4 text-ink">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-pretty text-muted">{c.text}</p>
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
