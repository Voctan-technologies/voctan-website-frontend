import Image from "next/image";
import { ringData } from "@/components/motion/ringBus";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

/** A photo of a real screen, 1280 x 860 or the same shape. */
function Screen({ src, className }: { src: string; className: string }) {
  return (
    <div className={cn("use-screen overflow-hidden rounded-[2.25rem] bg-white", className)}>
      <Image src={src} alt="" width={2000} height={1344} sizes="(min-width: 1400px) 94vw, 82rem" preload />
    </div>
  );
}

/** Two screens, one lying over the other: the first screen of our home page behind, a finished dub in front. */
function Screens() {
  return (
    <div className="use-board relative w-[max(82rem,94vw)]">
      <Screen src="/app/home-screen.webp" className="use-screen-back absolute inset-0" />
      <Screen src="/app/dub-ready.webp" className="use-screen-front relative" />
    </div>
  );
}

/**
 * The top of the Solutions page: the claim, and two real screens lying on the page, running off
 * its right edge. The wheel waits, unseen, until the charcoal of How it works.
 */
export function PageHero() {
  return (
    <section
      id="top"
      {...ringData({ at: "x:.79 y:1.65 r:.3 rot:0 c:1 f:.4 o:0", m: "x:.5 y:2.4 r:.4 rot:0 c:1 f:.4 o:0" })}
      className="relative flex min-h-[max(40rem,100svh)] flex-col overflow-clip"
    >
      <div className="relative z-10 gutter pt-32 lg:pt-36">
        <div className="mx-auto max-w-page">
          <Title as="h1" lines={["One voice.", "Every room."]} className="text-hero text-ink" />
          <p data-reveal className="mt-6 max-w-[26rem] text-intro text-pretty text-ink-soft">
            One recording of you, in nine Indian languages and English, still in your own voice.
          </p>
          <div data-reveal className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/contact" arrow>
              Request Early Access
            </ButtonLink>
            <ButtonLink href="#how" variant="ghost-dark">
              See how it works
            </ButtonLink>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="use-stage pointer-events-none relative min-h-[34rem] flex-1 max-lg:-mt-32 lg:absolute lg:inset-0"
      >
        <div className="absolute top-[14rem] left-[25%] sm:max-lg:top-[17rem] sm:max-lg:left-[20%] max-lg:origin-top-left max-lg:scale-[0.62] sm:max-lg:scale-[0.95] lg:top-[max(58%,35.5rem)] lg:left-[54%] xl:left-[max(44%,42rem)]">
          <Screens />
        </div>
      </div>
    </section>
  );
}
