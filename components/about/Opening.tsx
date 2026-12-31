import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES } from "@/lib/languages";

/**
 * "Welcome to today's class." in all ten languages, one to a line, on ten curves that share a centre.
 * `radius`: of the top curve, in px. `size`: of the letters. `gap`: from one line to the next.
 */
function Lines({
  id,
  radius,
  size,
  gap,
  className,
}: {
  id: string;
  radius: number;
  size: number;
  gap: number;
  className?: string;
}) {
  const reach = radius * 0.72; // how far the curves run to each side
  const height = radius - Math.sqrt(radius ** 2 - reach ** 2) + gap * ALL_LANGUAGES.length;
  return (
    <svg
      aria-hidden
      width={reach * 2}
      height={height}
      viewBox={`${-reach} ${-size * 1.4} ${reach * 2} ${height}`}
      className={cn("absolute top-0 left-1/2 max-w-none -translate-x-1/2", className)}
    >
      {ALL_LANGUAGES.map((l, k) => {
        const r = radius - k * gap;
        const x = r * 0.72;
        const y = Math.round((radius - Math.sqrt(r ** 2 - x ** 2)) * 10) / 10;
        return (
          <g key={l.code}>
            <path id={`${id}-${l.code}`} d={`M${-x} ${y}A${r} ${r} 0 0 1 ${x} ${y}`} fill="none" />
            <text
              lang={l.code}
              fontSize={size}
              textAnchor="middle"
              className="fill-violet-600 font-medium"
              opacity={0.64 - k * 0.035}
            >
              <textPath href={`#${id}-${l.code}`} startOffset="50%">
                {Array.from({ length: 9 }, () => l.line).join("\u2003\u2002")}
              </textPath>
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** The top of the About page: the title, one sentence, and the ten languages written out below them. */
export function Opening() {
  return (
    <section id="top" aria-label="About Voctan" className="relative overflow-x-clip pt-36 lg:pt-44">
      <div className="gutter text-center">
        <Title as="h1" lines={["Say it once.", "Be understood."]} className="text-hero text-ink max-sm:text-[10.4vw]" />
        <p data-reveal className="mx-auto mt-6 max-w-[36rem] text-intro text-balance text-ink-soft">
          We are building Voctan in India, so that anyone can be heard in the language their audience speaks, in their
          own voice.
        </p>
      </div>

      <div data-reveal className="about-lines relative mt-16 h-[25rem] lg:mt-20 lg:h-[34rem]">
        <Lines id="about-line" radius={2100} size={25} gap={46} className="max-lg:hidden" />
        <Lines id="about-line-s" radius={760} size={18} gap={36} className="lg:hidden" />
      </div>
    </section>
  );
}
