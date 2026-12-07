import { BookOpenText, Building2, Mic2, Newspaper } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { INDUSTRY_LIST } from "@/lib/industries";

function Pill({ children, lang, dark }: { children: ReactNode; lang?: string; dark?: boolean }) {
  return (
    <span
      lang={lang}
      className={
        dark
          ? "rounded-full bg-white px-3 py-1 text-sm font-medium text-ink"
          : "rounded-full border border-white bg-white/85 px-3 py-1 text-sm font-medium text-ink shadow-soft"
      }
    >
      {children}
    </span>
  );
}

function ClassVisual() {
  return (
    <div className="flex h-full flex-col gap-3 p-5 sm:p-7">
      <div className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-3 shadow-soft">
        <div>
          <p className="text-sm font-semibold text-ink">Physics, Chapter 4</p>
          <p className="mt-0.5 text-xs text-faint">Taught in Hindi, in the teacher’s own voice</p>
        </div>
        <span className="eyebrow inline-flex items-center gap-1.5 text-violet-700">
          <span className="blink size-1.5 rounded-full bg-violet-700" />
          Live class
        </span>
      </div>
      {/* the lecture, with the dub's captions on it */}
      <div className="charcoal relative flex min-h-32 flex-1 flex-col justify-between overflow-hidden rounded-2xl p-4">
        <p className="relative font-mono text-[11px] tracking-[0.14em] text-white/50 uppercase">Newton’s second law</p>
        <p className="relative text-center font-serif text-[clamp(1.8rem,3vw,2.6rem)] italic">F = m × a</p>
        <p lang="ta" className="relative mx-auto w-fit rounded-lg bg-black/45 px-3 py-1.5 text-center text-sm">
          விசை என்பது நிறை மற்றும் முடுக்கத்தின் பெருக்கல்.
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Pill lang="ta">தமிழ்</Pill>
        <Pill lang="bn">বাংলা</Pill>
        <Pill lang="mr">मराठी</Pill>
        <Pill lang="kn">ಕನ್ನಡ</Pill>
      </div>
    </div>
  );
}

function ArenaVisual() {
  const bars = [0.5, 0.9, 0.4, 0.75, 1, 0.55, 0.85, 0.35, 0.7, 0.95, 0.5, 0.8];
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden p-5 text-white sm:p-7">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(90%_80%_at_100%_0%,rgb(150_154_220/0.45),transparent_60%)]"
      />
      <div className="relative flex items-center justify-between">
        <span className="eyebrow inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1">
          <span className="blink size-1.5 rounded-full bg-violet-300" />
          Grand final
        </span>
        <span className="font-mono text-[11px] text-white/50">Caster mic</span>
      </div>
      <div aria-hidden className="relative flex h-10 items-center justify-between">
        {bars.map((h, i) => (
          <i
            key={i}
            className="eq-bar block w-1.5 rounded-full bg-violet-300"
            style={{ height: `${h * 100}%`, "--d": `${-((i * 0.17) % 1.15)}s` } as CSSProperties}
          />
        ))}
      </div>
      <div className="relative flex flex-wrap gap-1.5">
        <Pill dark lang="te">
          తెలుగు
        </Pill>
        <Pill dark lang="ml">
          മലയാളം
        </Pill>
        <Pill dark>English</Pill>
      </div>
    </div>
  );
}

function ReelVisual() {
  return (
    <div className="flex h-full items-center justify-center gap-3 p-5">
      {[
        { lang: "gu", text: "આજે કંઈક નવું!" },
        { lang: "pa", text: "ਅੱਜ ਕੁਝ ਨਵਾਂ!" },
      ].map((r, i) => (
        <div
          key={r.lang}
          className="relative flex h-52 w-32 flex-col justify-end overflow-hidden rounded-[20px] bg-[linear-gradient(170deg,#ffffff,#c9ccf0)] p-2.5 shadow-[0_24px_40px_-20px_rgb(20_20_50/0.6)]"
          style={{ transform: `rotate(${i ? 4 : -4}deg)` }}
        >
          <span className="absolute top-2.5 left-2.5 rounded-full bg-black/25 px-2 py-0.5 font-mono text-[9px] tracking-wider text-white uppercase">
            {r.lang}
          </span>
          <p lang={r.lang} className="rounded-lg bg-black/35 px-2 py-1.5 text-center text-xs font-medium text-white">
            {r.text}
          </p>
        </div>
      ))}
    </div>
  );
}

const VISUALS: Record<string, ReactNode> = {
  education: <ClassVisual />,
  gaming: <ArenaVisual />,
  creators: <ReelVisual />,
};
const TONE: Record<string, "light" | "dark" | "violet"> = { education: "light", gaming: "dark", creators: "violet" };

const TONES = {
  light: "border border-white bg-white/85 text-ink backdrop-blur-xl",
  dark: "charcoal",
  violet: "bg-[linear-gradient(120deg,#393c69,#6467a0_55%,#757ac4)] text-white",
};

/** More rooms where one person speaks to many. */
const ALSO = [
  {
    icon: Newspaper,
    who: "News and explainers",
    text: "Daily updates and explainers, out in every language the same day.",
  },
  { icon: Mic2, who: "Podcasts", text: "Long conversations, each speaker in their own voice." },
  { icon: Building2, who: "Training and onboarding", text: "One training video for teams across every state." },
  { icon: BookOpenText, who: "Public information", text: "Notices and guides that everyone can listen to." },
];

/**
 * The three main audiences as cards that stack on each other as the page
 * scrolls, over the ring opened up wide and faint behind them.
 */
export function UseCases() {
  return (
    <Block
      id="industries"
      label="Industries"
      ring={{ at: "x:.5 y:.56 r:.92 rot:-520 c:0 o:.3 f:.7", m: "x:.5 y:.55 r:1 o:.22 c:0 f:.7", lit: "all" }}
    >
      <SectionHead
        lines={["Made for classrooms,", "arenas and studios."]}
        lead="Wherever one person speaks to many, Voctan lets them speak to everyone in their own language."
      />

      {/* the cards stack on top of each other as the page scrolls */}
      <ol className="mt-12 space-y-4 lg:mt-16 lg:space-y-[12svh]">
        {INDUSTRY_LIST.map((c, i) => {
          const tone = TONE[c.id];
          const light = tone === "light";
          return (
            <li key={c.id} id={c.id} className="lg:sticky" style={{ top: `calc(6.5rem + ${i * 1.4}rem)` }}>
              <article
                className={cn(
                  "grid gap-2 rounded-[30px] p-2 shadow-[0_-20px_50px_-30px_rgb(30_30_60/0.35)] lg:h-[min(60svh,500px)] lg:grid-cols-[1fr_1.1fr]",
                  TONES[tone],
                )}
              >
                <div className="flex flex-col p-5 sm:p-8 lg:p-10">
                  <p className={cn("eyebrow inline-flex items-center gap-2", light ? "text-faint" : "text-white/60")}>
                    <c.icon aria-hidden className={cn("size-3.5", light ? "text-violet-700" : "text-violet-200")} />
                    {c.who}
                    <span className="ml-auto font-mono tracking-[0.2em]">0{i + 1} / 03</span>
                  </p>
                  <h3 className="h-display mt-auto pt-10 text-[clamp(1.9rem,3.2vw,2.7rem)] leading-[1.05]">
                    {c.title}
                  </h3>
                  <p
                    className={cn(
                      "mt-4 max-w-md text-[1.02rem] leading-relaxed text-pretty",
                      light ? "text-muted" : "text-white/70",
                    )}
                  >
                    {c.text}
                  </p>
                </div>
                <div
                  className={cn(
                    "h-64 overflow-hidden rounded-[24px] lg:h-auto",
                    light ? "bg-[linear-gradient(160deg,#dcdff7,#f6f6fa)]" : "bg-white/[0.06]",
                  )}
                >
                  {VISUALS[c.id]}
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <div className="mt-20 lg:mt-28">
        <p data-reveal className="eyebrow text-muted">
          Also a fit for
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {ALSO.map((a) => (
            <li
              key={a.who}
              data-reveal
              className="rounded-[22px] border border-white bg-white/75 p-5 shadow-soft backdrop-blur-xl"
            >
              <a.icon aria-hidden className="size-5 text-violet-700" />
              <h3 className="mt-6 text-[1.02rem] font-semibold text-ink">{a.who}</h3>
              <p className="mt-1.5 text-[0.93rem] leading-relaxed text-pretty text-muted">{a.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </Block>
  );
}
