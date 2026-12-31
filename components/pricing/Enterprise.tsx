import { ringData } from "@/components/motion/ringBus";
import { SoonMark } from "@/components/pricing/SoonMark";
import { Tick } from "@/components/pricing/Tick";
import { ButtonLink } from "@/components/ui/Button";
import { ENTERPRISE } from "@/lib/pricing";

/** The plan for teams, a wide card under the others: what they get. No price: that is agreed when we talk. */
export function Enterprise() {
  return (
    <article
      id="enterprise"
      // by now the wheel has left through the top
      {...ringData({ at: "x:.5 y:-.9 r:.62 rot:-40 c:0 o:0", m: "x:.5 y:-.6 r:.8 rot:-40 c:0 o:0", lit: "all" })}
      data-reveal
      className="plan-shell mt-3 grid rounded-[2.25rem] p-2 md:mt-4 lg:grid-cols-[1fr_2.1fr]"
    >
      <div className="flex flex-col rounded-[1.75rem] bg-white p-5 sm:p-8">
        <h2 className="text-title font-semibold tracking-[-0.01em] text-ink">{ENTERPRISE.name}</h2>
        <p className="h-display mt-8 text-h3 text-ink lg:mt-auto lg:pt-10">For schools, studios and whole teams.</p>
        <ButtonLink href="/contact" variant="dark" className="mt-6 w-full">
          Talk to us
        </ButtonLink>
      </div>
      <ul className="grid gap-x-10 gap-y-6 px-5 py-7 sm:grid-cols-2 sm:px-8 lg:px-10 lg:py-9">
        {ENTERPRISE.details.map((d) => (
          <li key={d.title} className="flex gap-3">
            <Tick className="mt-[0.1em]" />
            <div>
              <h3 className="text-ui font-semibold text-ink">
                {d.title}
                {d.isSoon ? <SoonMark className="ml-2" /> : null}
              </h3>
              <p className="mt-0.5 text-sm text-pretty text-muted">{d.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
