import { Fragment } from "react";
import { SocialSign } from "@/components/site/Socials";
import { cn } from "@/lib/cn";
import { FOUNDERS, type Founder } from "@/lib/founders";

/** One comma, round like the wheel. Two of them are a speech mark. */
const COMMA = "M5 0a5 5 0 0 1 5 5c0 4.8-2.5 8.3-6.3 10.2-1 .5-1.8-.7-1-1.5 1.2-1.2 2-2.4 2.3-3.7A5 5 0 0 1 5 0Z";

/** A speech mark at each end of the line. `open` turns it around. On phones they stand above the names, which need the room. */
function SpeechMark({ open = false }: { open?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 23 16"
      className={cn(
        "w-[1.15em] flex-none self-start overflow-visible fill-violet-400 max-md:absolute max-md:bottom-full max-md:mb-3",
        open ? "rotate-180 max-md:left-0" : "max-md:right-0",
      )}
    >
      <path d={COMMA} />
      <path d={COMMA} transform="translate(13)" />
    </svg>
  );
}

/**
 * The name and the sign of LinkedIn, together one link to the person's page there.
 * Phones show the first name only, so that the line stays one line.
 */
function Person({ name, linkedin }: Founder) {
  const [first, ...rest] = name.split(" ");
  const look = "group inline-flex items-center gap-[0.4em]";
  const person = (
    <span>
      {first}
      <span className="max-md:sr-only"> {rest.join(" ")}</span>
    </span>
  );
  if (!linkedin) return <span className={look}>{person}</span>;
  return (
    <a
      href={linkedin}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(look, "rounded-full py-2 transition-colors hover:text-violet-700")}
    >
      {person}
      <SocialSign
        id="linkedin"
        className="size-[0.85em] fill-violet-500 transition-colors group-hover:fill-violet-700"
      />
      <span className="sr-only"> on LinkedIn, opens in a new tab</span>
    </a>
  );
}

/** The end of the About page: the founders in one quiet line (the author's choice). The words never say how many we are. */
export function Founders() {
  return (
    <section id="founders" aria-label="Founders" className="relative gutter section-b max-md:pt-6">
      <div
        data-reveal
        className="relative mx-auto flex w-fit items-center gap-[0.7em] text-[clamp(0.84rem,4vw,1.05rem)] font-medium whitespace-nowrap text-ink md:text-[min(var(--text-h4),2.15vw)]"
      >
        <SpeechMark open />
        <p className="flex items-center">
          <span className="font-normal text-muted max-md:absolute max-md:bottom-full max-md:left-1/2 max-md:mb-3 max-md:-translate-x-1/2 md:mr-[0.6em]">
            Founded by{" "}
          </span>
          {FOUNDERS.map((f, i) => (
            <Fragment key={f.name}>
              {i > 0 && (
                <>
                  <svg
                    aria-hidden
                    viewBox="0 0 10 16"
                    className="mr-[0.5em] ml-[0.3em] w-[0.27em] translate-y-[0.32em] overflow-visible fill-violet-400"
                  >
                    <path d={COMMA} />
                  </svg>
                  <span className="sr-only">, </span>
                </>
              )}
              <Person {...f} />
            </Fragment>
          ))}
        </p>
        <SpeechMark />
      </div>
    </section>
  );
}
