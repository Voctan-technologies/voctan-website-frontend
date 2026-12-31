import type { ReactNode } from "react";
import { Block, SectionHead } from "@/components/ui/Section";
import { SoonMark } from "@/components/pricing/SoonMark";
import { cn } from "@/lib/cn";
import { ChatArt, Hills, MusicArt } from "./FeatureArt";
import { EditArt, HinglishArt } from "./TranslateArt";

/** The dark shape with a bite out of its corner: one voice as a range of hills, with a language at every turn. */
function VoiceCard() {
  return (
    <article className="about-notch charcoal relative overflow-hidden pb-80 [--nh:17rem] [--nw:42cqw] [--r:2.75rem] lg:h-[max(34rem,36cqw)] lg:pb-0 xl:[--nh:14.5rem]">
      <Hills className="absolute inset-x-0 bottom-0 h-80 w-full text-violet-300 lg:h-full" />
      <div className="relative p-5 pb-0 sm:p-10 sm:pb-0 lg:p-14">
        <h3 className="h-display max-w-[17ch] text-h3 text-white">Your own voice, in every language</h3>
        <p className="mt-4 max-w-sm text-pretty text-white/70">
          People hear you, not a stock voice. It is copied only after you confirm permission.
        </p>
      </div>
    </article>
  );
}

/** Sits in the bite: a sentence in two languages, taken as one. */
function HinglishCard() {
  return (
    <article className="about-card flex flex-col lg:absolute lg:right-0 lg:bottom-0 lg:h-[15.75rem] lg:w-[calc(42cqw-1.25rem)] xl:h-[13.25rem]">
      <div aria-hidden className="about-stage min-h-44 flex-1 sm:min-h-28 xl:min-h-0">
        <HinglishArt />
      </div>
      <div className="px-5 pt-4 pb-3 sm:px-6 xl:pt-3.5 xl:pb-2">
        <h3 className="h-display text-h4 text-ink">Hinglish, understood</h3>
        <p className="mt-1.5 text-muted">Hindi and English in one sentence is one sentence.</p>
      </div>
    </article>
  );
}

function Tile({
  title,
  text,
  isSoon,
  className,
  children,
}: {
  title: string;
  text: string;
  isSoon?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article data-reveal className={cn("about-card", className)}>
      <div aria-hidden className="about-stage h-[16rem]">
        {children}
      </div>
      <div className="px-5 pt-6 pb-5 sm:px-6">
        <h3 className="h-display text-h4 text-ink">{title}</h3>
        <p className="mt-2 text-pretty text-muted">{text}</p>
        {/* on a line of its own, so it stands in the same place on every card */}
        {isSoon ? <SoonMark label="Coming soon" className="mt-3" /> : null}
      </div>
    </article>
  );
}

/** What is inside every dub: one dark shape with a white card set into it, and three more below. */
export function Features() {
  return (
    <Block id="features" label="Features">
      <SectionHead lines={["Everything a good dub", "needs, built in."]} />

      <div className="mt-12 space-y-5 lg:mt-16">
        <div data-reveal className="@container relative space-y-5 lg:space-y-0">
          <VoiceCard />
          <HinglishCard />
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr]">
          <Tile title="The music stays" text="Only the voice changes." className="md:max-xl:col-span-2">
            <MusicArt />
          </Tile>
          <Tile title="Edit any line" text="Change the words, and it is spoken again." isSoon>
            <EditArt />
          </Tile>
          <Tile title="Captions and chat" text="Everyone reads along in their own language." isSoon>
            <ChatArt />
          </Tile>
        </div>
      </div>
    </Block>
  );
}
