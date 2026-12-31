import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Block, Title } from "@/components/ui/Section";

/** A photo set in the line like a word. It opens from its middle as it scrolls in (about.css). */
function Photo({ of }: { of: "classrooms" | "arenas" | "studios" }) {
  return (
    <span className="about-photo">
      <Image src={`/rooms/word-${of}.jpg`} alt="" fill sizes="12rem" className="object-cover" />
    </span>
  );
}

/**
 * Who it is for, in one sentence with a photo beside each word. The Solutions page shows the three with real videos.
 * Phones stack it left-aligned, a photo at the start of each line, so the photos stand in one column.
 */
export function UseCases() {
  return (
    <Block id="industries" label="Industries" className="text-center">
      <Title
        lines={[
          <>
            {/* phones: an empty place as wide as a photo, so "Made for" starts where the words below start */}
            <span aria-hidden className="hidden w-[2.13em] max-sm:inline-block" /> Made for <br className="sm:hidden" />
            <Photo of="classrooms" /> classrooms,
          </>,
          <>
            <Photo of="arenas" /> arenas and <br className="sm:hidden" />
            <Photo of="studios" /> studios.
          </>,
        ]}
        className="about-made-for text-[min(var(--text-hero),5.3vw)] leading-none text-ink max-sm:mx-auto max-sm:w-fit max-sm:text-left max-sm:text-[8vw] max-sm:leading-[1.08]"
      />
      <p data-reveal className="mx-auto mt-8 max-w-[34rem] text-intro text-balance text-ink-soft lg:mt-10">
        Wherever one person speaks to many, Voctan lets them speak to everyone in their own language.
      </p>
      <div data-reveal className="mt-8">
        <ButtonLink href="/solutions#who" variant="ghost-dark">
          See how it is used
        </ButtonLink>
      </div>
    </Block>
  );
}
