import { Captions, Check, Music, PencilLine, RefreshCw } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Mark } from "@/components/site/Logo";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";

function Tile({
  title,
  text,
  children,
  className,
  visualClassName,
}: {
  title: string;
  text: string;
  children: ReactNode;
  className?: string;
  visualClassName?: string;
}) {
  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-[22px] border border-white bg-white/75 p-2 shadow-soft backdrop-blur-xl",
        className,
      )}
    >
      <div
        className={cn(
          "relative min-h-44 flex-1 overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#eceefb,#f8f8fb)]",
          visualClassName,
        )}
      >
        {children}
      </div>
      <div className="p-4 sm:p-5">
        <h3 className="text-[1.15rem] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
        <p className="mt-1.5 leading-relaxed text-pretty text-muted">{text}</p>
      </div>
    </article>
  );
}

/** The mark in an orb, with the languages around it. */
function VoiceVisual() {
  const chips = [
    { t: "தமிழ்", lang: "ta", style: { top: "10%", left: "12%" } },
    { t: "বাংলা", lang: "bn", style: { top: "18%", right: "8%" } },
    { t: "తెలుగు", lang: "te", style: { top: "48%", left: "4%" } },
    { t: "ಕನ್ನಡ", lang: "kn", style: { top: "52%", right: "4%" } },
    { t: "മലയാളം", lang: "ml", style: { bottom: "12%", left: "11%" } },
    { t: "ਪੰਜਾਬੀ", lang: "pa", style: { bottom: "8%", right: "13%" } },
  ];
  return (
    <div className="absolute inset-0 grid place-items-center">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_50%,rgb(136_141_218/0.4),transparent_70%)]"
      />
      <div aria-hidden className="absolute size-[19rem] rounded-full border border-dashed border-violet-300" />
      <div
        aria-hidden
        className="dial-spin absolute size-[13rem] rounded-full border border-violet-300"
        style={{ "--cx": "50%", "--cy": "50%" } as CSSProperties}
      >
        <span className="absolute -top-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full bg-violet-700" />
        <span className="absolute bottom-3 left-3 size-2 rounded-full bg-charcoal" />
      </div>
      <span className="relative grid size-28 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#bbbff1,#757ac4_55%,#4d5186)] text-white shadow-[0_24px_50px_-20px_rgb(77_81_134/0.9)]">
        <Mark className="w-13" />
      </span>
      {chips.map((c) => (
        <span
          key={c.lang}
          lang={c.lang}
          className="absolute rounded-full border border-white bg-white/90 px-3 py-1.5 text-sm font-semibold text-ink shadow-soft"
          style={c.style}
        >
          {c.t}
        </span>
      ))}
    </div>
  );
}

function MusicVisual() {
  const track = (heights: number[], cls: string) => (
    <span aria-hidden className="flex h-6 flex-1 items-center justify-between">
      {heights.map((h, i) => (
        <i key={i} className={cn("w-1 rounded-full", cls)} style={{ height: `${h * 100}%` }} />
      ))}
    </span>
  );
  const a = [0.4, 0.8, 0.5, 1, 0.6, 0.9, 0.35, 0.7, 0.55, 0.95, 0.45, 0.8, 0.6, 0.4, 0.75, 0.5];
  const b = [0.6, 0.45, 0.7, 0.5, 0.65, 0.4, 0.7, 0.55, 0.6, 0.45, 0.7, 0.5, 0.65, 0.4, 0.6, 0.5];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 p-5">
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft">
        <span className="grid size-8 flex-none place-items-center rounded-full bg-violet-100 text-violet-700">
          <RefreshCw aria-hidden className="size-4" />
        </span>
        {track(a, "bg-violet-600")}
        <span className="eyebrow w-14 flex-none text-right text-violet-700">Dubbed</span>
      </div>
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft">
        <span className="grid size-8 flex-none place-items-center rounded-full bg-sunken text-ink">
          <Music aria-hidden className="size-4" />
        </span>
        {track(b, "bg-ink/25")}
        <span className="eyebrow w-14 flex-none text-right text-faint">Kept</span>
      </div>
    </div>
  );
}

function CaptionVisual() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2.5 p-5">
      <div className="charcoal flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-sm">
        <Captions aria-hidden className="size-4.5 flex-none text-violet-300" />
        <span lang="bn">আজকের ক্লাসে আপনাদের স্বাগত।</span>
      </div>
      <div className="ml-6 w-fit rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-sm text-ink shadow-soft">
        <span lang="ta">நன்றி, மிகவும் தெளிவாக இருந்தது!</span>
        <span className="mt-0.5 block text-xs text-faint">Thank you, that was very clear!</span>
      </div>
    </div>
  );
}

function EditVisual() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 p-5">
      <div className="rounded-2xl bg-white p-3.5 shadow-soft">
        <p className="font-mono text-[11px] text-faint">Line 4 at 0:12</p>
        <p className="mt-1.5 text-[0.95rem] leading-snug text-ink">
          Welcome to{" "}
          <span className="rounded-md bg-violet-100 px-1 py-0.5 text-violet-800">
            today’s class
            <span aria-hidden className="blink ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-violet-700" />
          </span>
        </p>
      </div>
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs text-faint">
          <PencilLine aria-hidden className="size-3.5" />
          Edited
        </span>
        <span className="charcoal inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium">
          <RefreshCw aria-hidden className="size-3" />
          Re-voice line
        </span>
      </div>
    </div>
  );
}

function TimingVisual() {
  const cues = [
    { at: "0:04", hi: "नमस्ते दोस्तों", out: "வணக்கம் நண்பர்களே" },
    { at: "0:07", hi: "आज हम शुरू करेंगे", out: "இன்று தொடங்குவோம்" },
  ];
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2 p-5">
      {cues.map((c) => (
        <div key={c.at} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 shadow-soft">
          <span className="font-mono text-[11px] text-faint">{c.at}</span>
          <span className="min-w-0 flex-1 truncate text-sm">
            <span lang="hi" className="text-faint">
              {c.hi}
            </span>
            <span className="mx-1.5 text-faint">→</span>
            <span lang="ta" className="font-medium text-ink">
              {c.out}
            </span>
          </span>
          <span className="grid size-5 flex-none place-items-center rounded-full bg-violet-700 text-white">
            <Check aria-hidden strokeWidth={3} className="size-3" />
          </span>
        </div>
      ))}
    </div>
  );
}

function HinglishVisual() {
  const words: Array<[string, "hi" | "en"]> = [
    ["Aaj", "hi"],
    ["hum", "hi"],
    ["gravity", "en"],
    ["ke", "hi"],
    ["baare", "hi"],
    ["mein", "hi"],
    ["seekhenge,", "hi"],
    ["so", "en"],
    ["please", "en"],
    ["notebook", "en"],
    ["ready", "en"],
    ["rakhiye.", "hi"],
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-5 p-6 lg:p-8">
      <p className="flex flex-wrap gap-x-1.5 gap-y-2 text-[1.05rem] lg:text-xl">
        {words.map(([w, kind], i) => (
          <span
            key={i}
            className={cn(
              "rounded-lg px-2 py-1 font-medium",
              kind === "hi" ? "bg-violet-100 text-violet-800" : "bg-charcoal text-white",
            )}
          >
            {w}
          </span>
        ))}
      </p>
      <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-violet-500" /> Hindi
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full bg-charcoal" /> English
        </span>
        <span className="inline-flex items-center gap-1.5 text-ink sm:ml-auto">
          <Check aria-hidden strokeWidth={3} className="size-4 text-violet-700" /> One sentence, understood
        </span>
      </p>
    </div>
  );
}

/** Everything that goes into one dub. The ring rests beside the headline, and the tiles rise over it. */
export function Features() {
  return (
    <Block
      id="features"
      label="Features"
      ring={{
        at: "x:.8 y:.3 r:.22 rot:-400 c:1",
        m: "x:.92 y:.12 r:.3 o:.45 c:0",
        label: "Built in",
        sub: "to every dub",
        lit: "all",
      }}
    >
      <SectionHead
        layout="stack"
        lines={["Everything a good dub", "needs, built in."]}
        lead="A dub only works when it sounds like the speaker and lands on the right moment. These are the parts that make that happen."
        className="max-w-[640px]"
      />

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:grid-rows-2 lg:gap-5">
        <div data-reveal className="md:col-span-2 lg:col-span-1 lg:row-span-2">
          <Tile
            title="Your own voice, in every language"
            text="Viewers hear you, not a stock voice, even in a language you do not speak."
            visualClassName="min-h-80"
          >
            <VoiceVisual />
          </Tile>
        </div>
        <div data-reveal>
          <Tile
            title="Timed to the picture"
            text="Each dubbed line starts at the moment it was said, so lips and slides still match."
          >
            <TimingVisual />
          </Tile>
        </div>
        <div data-reveal>
          <Tile title="The music stays" text="The voice is separated from the music, dubbed, and mixed back in.">
            <MusicVisual />
          </Tile>
        </div>
        <div data-reveal>
          <Tile
            title="Captions and translated chat"
            text="Viewers read along in their language and chat across languages."
          >
            <CaptionVisual />
          </Tile>
        </div>
        <div data-reveal>
          <Tile title="Edit any line" text="Change the words of a line in Studio and have it voiced again.">
            <EditVisual />
          </Tile>
        </div>
      </div>

      <div data-reveal className="mt-4 lg:mt-5">
        <article className="grid overflow-hidden rounded-[22px] border border-white bg-white/75 p-2 shadow-soft backdrop-blur-xl lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-center p-5 lg:p-8">
            <h3 className="h-display text-[1.8rem] text-ink">Hinglish, understood</h3>
            <p className="mt-3 max-w-md leading-relaxed text-pretty text-muted">
              Speak the way you normally do. Hindi and English in the same sentence are picked up as one line and
              translated together.
            </p>
          </div>
          <div className="rounded-[18px] bg-white">
            <HinglishVisual />
          </div>
        </article>
      </div>
    </Block>
  );
}
