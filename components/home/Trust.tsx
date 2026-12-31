import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { legal } from "@/lib/site";

const RULES = [
  {
    title: "Your Data, Your Control",
    text: "Uploads and dubs follow our stated data-retention policy. Saved voices stay under your control.",
  },
  {
    title: "Transparent AI Labelling",
    text: "AI-generated dubbed content is clearly identified, so people know the voice was made with AI.",
  },
  {
    title: "Consent Comes First",
    text: "Before any voice is copied, you must confirm that you have the speaker’s permission to use it.",
  },
];

/**
 * On the left the title, and under it the three rules, each on a pale level of the page itself: it comes in from the left
 * edge of the screen with one soft curved end, like the white staircase behind the home statement. The middle one reaches
 * further out. On the right the wheel, which rides with the section; on phones it is pale, behind the rules.
 */
export function Trust() {
  return (
    <Block
      id="trust"
      label="Trust"
      ring={{ at: "rot:-450 c:1", m: "rot:-450 o:.22 c:0", label: "Yours", sub: "your voice", lit: "all", rides: true }}
      className="overflow-x-clip"
    >
      <div className="relative lg:grid lg:grid-cols-[37rem_1fr] lg:items-center lg:gap-12 xl:grid-cols-[40rem_1fr] xl:gap-24">
        <div>
          <SectionHead
            layout="stack"
            lines={[
              <span key="title" className="block leading-[1.14] text-balance">
                Your voice, identity and control.
              </span>,
            ]}
            lead="Copying a voice is a serious thing. These rules are part of how Voctan works, not settings you can turn off."
          />

          <ul className="mt-12 space-y-5 lg:mt-14 lg:space-y-6">
            {RULES.map((rule, i) => (
              <li
                key={rule.title}
                data-reveal
                className={cn("relative py-5 pr-5 sm:py-6 sm:pr-10 lg:py-7", i !== 1 && "mr-4 sm:mr-16 lg:mr-20")}
              >
                <span aria-hidden className="page-level" />
                <div className="relative max-w-[27rem]">
                  <h3 className="text-title font-semibold tracking-[-0.01em] text-ink">{rule.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-pretty text-muted">{rule.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <Link
            data-reveal
            href={legal.privacy}
            className="group mt-10 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-base font-medium text-ink transition-colors hover:border-ink"
          >
            Read the privacy policy
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* the wheel's place */}
        <div
          aria-hidden
          data-ring-seat
          className="pointer-events-none aspect-square max-lg:absolute max-lg:top-[62%] max-lg:left-[66%] sm:max-lg:left-[68%] max-lg:-z-10 max-lg:w-[88vw] max-lg:-translate-y-1/2 lg:mx-auto lg:w-[min(100%,37rem)]"
        />
      </div>
    </Block>
  );
}
