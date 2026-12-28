import { IndustryScene } from "@/components/home/IndustryScenes";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { Block, SectionHead } from "@/components/ui/Section";
import { INDUSTRY_LIST } from "@/lib/industries";

/**
 * Who it is for. The ring opens up behind this section, very large and faint,
 * and the three cards float over it like glass, each showing the moment it
 * is used: a lecture, a stream, a reel (IndustryScenes).
 */
export function IndustriesTeaser() {
  return (
    <Block
      id="who"
      label="Industries"
      ring={{ at: "x:.5 y:.62 r:.95 rot:-330 c:0 o:.32 f:.7", m: "x:.5 y:.6 r:1 o:.22 c:0 f:.7", lit: "all" }}
    >
      <SectionHead
        quiet={1}
        lines={["Made for classrooms,", "arenas and studios."]}
        lead="Wherever one person speaks to many, Voctan lets them speak to everyone in their own language."
      />

      <ul className="mt-14 grid gap-4 lg:grid-cols-3 lg:gap-5">
        {INDUSTRY_LIST.map((c) => (
          <li key={c.id} data-reveal>
            <SiteLink
              href="/industries#industries"
              className="group flex h-full flex-col rounded-[26px] md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-center border border-white bg-white/70 p-2.5 shadow-[0_0_0_1px_rgb(31_30_38/0.06),0_1px_2px_rgb(23_22_28/0.04),0_10px_24px_-20px_rgb(40_40_70/0.22)] transition-[background-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_1px_2px_rgb(23_22_28/0.05),0_24px_44px_-22px_rgb(40_40_70/0.35)]"
            >
              <IndustryScene c={c} />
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
