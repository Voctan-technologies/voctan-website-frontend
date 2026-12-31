import { Minus } from "lucide-react";
import { Fragment } from "react";
import { SoonMark } from "@/components/pricing/SoonMark";
import { Tick } from "@/components/pricing/Tick";
import { cn } from "@/lib/cn";
import { COMPARE, ENTERPRISE, money, PLANS, priceOf, type Currency, type Period } from "@/lib/pricing";

// while the names stand under the menu, this covers the rows that pass above them
const COVER = "lg:before:absolute lg:before:inset-x-0 lg:before:bottom-full lg:before:h-[4.75rem] lg:before:bg-page";
const PICK = PLANS.findIndex((p) => p.isPick);

function Cell({ value, isPick }: { value: string | boolean; isPick: boolean }) {
  if (typeof value === "string") return value;
  return value ? (
    <>
      <Tick tone={isPick ? "violet" : "ink"} className="mx-auto" />
      <span className="sr-only">Yes</span>
    </>
  ) : (
    <>
      <Minus aria-hidden className="mx-auto size-4 text-ink/25" />
      <span className="sr-only">No</span>
    </>
  );
}

/**
 * Every plan against every feature. On a wide screen the names and prices stay in sight under the menu; on a tablet
 * the plans slide under the names of the features; on a phone the names slide with them (the author, 31 December:
 * the pinned names took half the screen).
 */
export function PlanTable({ currency, period }: { currency: Currency; period: Period }) {
  const heads = [
    ...PLANS.map((p) => ({
      name: p.name,
      price: money(priceOf(p, currency, period), currency) + (p.isOnce ? "" : ` a ${period}`),
    })),
    { name: ENTERPRISE.name, price: "Talk to us" },
  ];
  return (
    <div
      data-reveal
      className="overflow-hidden rounded-[2.25rem] bg-white shadow-[inset_0_0_0_1px_#d9dbe8] lg:overflow-visible"
    >
      {/* it scrolls sideways on phones, so the keyboard has to be able to reach it. `relative` keeps the
          hidden "Yes" and "No" inside, or they make the page itself wider */}
      <div
        tabIndex={0}
        role="region"
        aria-label="All plans compared"
        className="relative overflow-x-auto overscroll-x-contain rounded-[inherit] lg:overflow-visible"
      >
        <table className="w-full min-w-[56rem] table-fixed border-separate border-spacing-0 text-center text-sm">
          <thead>
            <tr>
              <th
                scope="col"
                className={cn(
                  "sticky left-0 z-20 w-[10.5rem] bg-charcoal max-sm:static sm:w-[19rem] lg:top-[4.75rem] lg:rounded-tl-[2.25rem]",
                  COVER,
                )}
              >
                <span className="sr-only">Feature</span>
              </th>
              {heads.map((head, i) => (
                <th
                  key={head.name}
                  scope="col"
                  className={cn(
                    "px-3 pt-6 pb-5 align-bottom font-normal lg:sticky lg:top-[4.75rem] lg:z-10",
                    COVER,
                    i === PICK ? "bg-violet-600" : "bg-charcoal",
                    i === heads.length - 1 && "lg:rounded-tr-[2.25rem]",
                  )}
                >
                  <span className="h-display block text-title leading-tight text-white">{head.name}</span>
                  <span className="mt-1.5 block text-white/70">{head.price}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPARE.map((group) => (
              <Fragment key={group.title}>
                <tr>
                  <th
                    scope="rowgroup"
                    className="sticky left-0 z-10 bg-white pt-9 pb-3 pl-5 max-sm:static text-left text-ui font-semibold text-violet-700 sm:pl-8"
                  >
                    {group.title}
                  </th>
                  {heads.map((head, i) => (
                    <td key={head.name} className={cn(i === PICK && "bg-violet-50")} />
                  ))}
                </tr>
                {group.rows.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-t border-ink/[0.07] bg-white py-4 pr-3 pl-5 max-sm:static text-left font-medium text-ink sm:pl-8"
                    >
                      {row.label} {row.isSoon ? <SoonMark /> : null}
                      {row.note ? (
                        <span className="mt-0.5 block font-normal text-muted max-sm:hidden">{row.note}</span>
                      ) : null}
                    </th>
                    {row.cells.map((value, i) => (
                      <td
                        key={i}
                        className={cn(
                          "border-t border-ink/[0.07] px-3 py-4 text-ink-soft",
                          i === PICK && "bg-violet-50",
                        )}
                      >
                        <Cell value={value} isPick={i === PICK} />
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div aria-hidden className="h-6 lg:h-8" />
    </div>
  );
}
