import { ringData } from "@/components/motion/ringBus";
import { SiteLink } from "@/components/site/Nav";
import { Title } from "@/components/ui/Section";

const INDEX = [
  { n: "01", label: "How it works", href: "/industries#how" },
  { n: "02", label: "Products", href: "/industries#products" },
  { n: "03", label: "Industries", href: "/industries#industries" },
];

/** The top of the Industries page: what this page covers, with the ring lit in all ten languages. */
export function PageHero() {
  return (
    <section
      id="top"
      {...ringData({
        at: "x:.76 y:.54 r:.4 rot:0 c:1",
        m: "x:.86 y:.16 r:.42 o:.45 c:0",
        label: "10",
        sub: "languages, one voice",
        lit: "all",
      })}
      className="relative flex min-h-[max(640px,100svh)] flex-col justify-center px-5 pt-32 pb-20 sm:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="max-w-[640px]">
          <Title as="h1" lines={["One voice.", "Every room."]} className="text-[clamp(2.7rem,6.4vw,5.6rem)] text-ink" />
          <p data-reveal className="mt-7 max-w-[520px] text-[1.08rem] leading-relaxed text-pretty text-ink-soft">
            How one recording of you becomes ten languages, the three products built on it, and the rooms it is made
            for: classrooms, arenas and studios.
          </p>

          <ol data-reveal className="mt-10 grid max-w-[560px] gap-2 sm:grid-cols-3">
            {INDEX.map((item) => (
              <li key={item.n}>
                <SiteLink
                  href={item.href}
                  className="flex h-full items-center justify-between gap-3 rounded-2xl border border-white bg-white/70 px-4 py-3.5 text-[0.95rem] font-medium text-ink shadow-soft backdrop-blur-xl transition-colors hover:bg-white"
                >
                  {item.label}
                  <span className="font-mono text-[11px] tracking-[0.18em] text-faint">{item.n}</span>
                </SiteLink>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
