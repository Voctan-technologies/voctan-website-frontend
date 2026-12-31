"use client";

import { useState } from "react";
import { Enterprise } from "@/components/pricing/Enterprise";
import { Estimate } from "@/components/pricing/Estimate";
import { PlanTable } from "@/components/pricing/PlanTable";
import { SoonMark } from "@/components/pricing/SoonMark";
import { Tick } from "@/components/pricing/Tick";
import { ringData } from "@/components/motion/ringBus";
import { ButtonLink } from "@/components/ui/Button";
import { Questions } from "@/components/ui/Questions";
import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import {
  digits,
  minutesText,
  perMinute,
  PLANS,
  priceOf,
  SIGN,
  type Currency,
  type Period,
  type Plan,
  type Point,
  questions,
} from "@/lib/pricing";

/**
 * One of two, as a round switch: the chosen one is black, like our main button. Real radio buttons, so the arrow keys
 * work.
 */
function Choice<T extends string>({
  name,
  legend,
  options,
  value,
  onPick,
}: {
  name: string;
  legend: string;
  options: Array<{ id: T; label: string; note?: string }>;
  value: T;
  onPick: (id: T) => void;
}) {
  return (
    <fieldset className="plan-shell flex rounded-full p-1">
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer">
          <input
            type="radio"
            name={name}
            checked={value === o.id}
            onChange={() => onPick(o.id)}
            className="peer absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
          />
          <span
            className={cn(
              "flex h-10 items-center gap-2 rounded-full px-5 text-ui font-medium whitespace-nowrap transition-colors duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
              value === o.id ? "graphite bg-ink text-white shadow-soft" : "text-ink-soft hover:text-ink",
            )}
          >
            {o.label}
            {o.note ? (
              <span className={cn("text-sm font-normal", value === o.id ? "text-violet-200" : "text-violet-700")}>
                {o.note}
              </span>
            ) : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** A price in the display letters. The sign is smaller and in the reading font: ours has no rupee. */
function Price({ amount, currency, className }: { amount: number; currency: Currency; className?: string }) {
  return (
    // a new key plays the small rise again when the switch changes the number
    <span key={`${currency}${amount}`} className={cn("word-in inline-flex items-start", className)}>
      <span className="mt-[0.08em] mr-[0.1em] font-sans text-[0.55em] leading-none font-semibold">
        {SIGN[currency]}
      </span>
      <span className="h-display">{digits(amount, currency)}</span>
    </span>
  );
}

function PlanCard({ plan, currency, period }: { plan: Plan; currency: Currency; period: Period }) {
  const isPick = plan.isPick;
  const isFree = plan.price[currency] === 0;
  const quiet = isPick ? "text-white/70" : "text-muted";
  const points: Point[] = plan.above ? [{ text: `Everything in ${plan.above}` }, ...plan.points] : plan.points;
  return (
    <li
      data-reveal
      className={cn(
        "flex w-[86%] flex-none snap-center flex-col rounded-[2.25rem] p-2 sm:w-[21rem] md:w-auto",
        // on wide screens our pick stands taller than the others, by the height of its label
        isPick ? "charcoal" : "plan-shell xl:mt-11",
      )}
    >
      {isPick ? <p className="grid h-11 place-items-center pb-1 text-ui font-medium text-white">Our pick</p> : null}

      <div
        className={cn("flex flex-col rounded-[1.75rem] p-5", isPick ? "bg-violet-600 text-white" : "bg-white text-ink")}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-title font-semibold tracking-[-0.01em]">{plan.name}</h2>
          <p className="text-right">
            <Price amount={priceOf(plan, currency, period)} currency={currency} className="text-h2" />
            <span className={cn("mt-1 block text-sm", quiet)}>{isFree ? "to try it" : `a ${period}`}</span>
          </p>
        </div>
        <p
          className={cn(
            "mt-8 min-h-[2.6em] text-ui leading-snug text-pretty",
            isPick ? "text-white/85" : "text-ink-soft",
          )}
        >
          {plan.who}
        </p>
        <ButtonLink href="/contact" variant={isPick ? "light" : "dark"} className="mt-5 w-full max-sm:px-3!">
          Request Early Access
        </ButtonLink>
      </div>

      <div className="px-5 pt-6 pb-6">
        <p className={cn("flex items-baseline justify-between gap-3 text-ui", isPick ? "text-white" : "text-ink")}>
          <span className="font-semibold">
            {plan.isOnce ? `${minutesText(plan)} of dubbing, once` : `${plan.minutes} dubbed minutes`}
          </span>
          {isFree ? null : <span className={quiet}>{perMinute(plan, currency, period)} each</span>}
        </p>
        <p className={cn("mt-1 text-sm text-pretty", quiet)}>{plan.enoughFor}</p>
        <ul
          className={cn(
            "mt-5 space-y-3.5 border-t pt-5 text-ui",
            isPick ? "border-white/15 text-white/90" : "border-ink/10 text-ink-soft",
          )}
        >
          {points.map((p) => (
            <li key={p.text} className="flex items-start gap-3">
              <Tick tone={isPick ? "white" : "ink"} className="mt-[0.1em]" />
              <span>
                {p.text}
                {p.isSoon ? <SoonMark isOnDark={isPick} className="ml-2" /> : null}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

/**
 * The Pricing page: the plans with the one for teams under them, all of them compared, the one that fits, and the
 * questions. Every card is built the same way: a shell with a panel in it. The panel has the name, the price and the
 * button; what you get stands under it on the shell.
 * Nothing can be bought here yet: every button goes to the contact page.
 */
export function Pricing() {
  const [currency, setCurrency] = useState<Currency>("inr");
  const [period, setPeriod] = useState<Period>("month");

  return (
    <>
      <section
        id="top"
        aria-label="Pricing"
        // The lower edge of the wheel hangs over the title, in the middle. Below lg its edge is at 80vmin - 26svh
        // (the pose in `m`), so the title starts under that on every phone and tablet.
        {...ringData({ at: "x:.5 y:-.35 r:.62 rot:0 c:0", m: "x:.5 y:-.26 r:.8 c:0 o:.8", lit: "all" })}
        className="relative gutter pt-[max(9rem,calc(80vmin-26svh+3rem))] section-b lg:pt-[max(13rem,24svh)]"
      >
        <div className="mx-auto max-w-page">
          <div className="text-center">
            <Title
              as="h1"
              lines={["Priced by the minute."]}
              className="text-hero text-balance text-ink max-sm:text-[11vw]"
            />
            <p data-reveal className="mx-auto mt-5 max-w-[30rem] text-intro text-balance text-ink-soft">
              Voctan Studio is in private beta. These plans start when sign-ups open.
            </p>
            <div data-reveal className="mt-8 flex flex-wrap justify-center gap-2.5">
              <Choice
                name="period"
                legend="Pay by the month or the year"
                options={[
                  { id: "month", label: "Monthly" },
                  { id: "year", label: "Yearly", note: "2 months free" },
                ]}
                value={period}
                onPick={setPeriod}
              />
              <Choice
                name="currency"
                legend="Currency"
                options={[
                  { id: "inr", label: "₹" },
                  { id: "usd", label: "$" },
                ]}
                value={currency}
                onPick={setCurrency}
              />
            </div>
          </div>

          {/* phones: a row to swipe, with the next plan showing at the edge */}
          <ul className="-mx-4 mt-8 flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto px-4 py-2 sm:-mx-8 sm:px-8 md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:p-0 xl:grid-cols-4">
            {PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} currency={currency} period={period} />
            ))}
          </ul>
          <Enterprise />

          <p data-reveal className="mx-auto mt-8 max-w-xl text-center text-sm text-pretty text-muted">
            A dubbed minute is one minute of video in one language.
          </p>
        </div>
      </section>

      <section
        id="compare"
        aria-label="All plans compared"
        {...ringData({ at: "x:1.2 y:.3 r:.34 rot:-80 c:0 o:0", m: "x:1.2 y:.1 r:.4 c:0 o:0", lit: "all" })}
        className="relative gutter"
      >
        <div className="mx-auto max-w-page">
          <Title
            lines={["Every plan, side by side."]}
            className="mb-10 text-center text-h2 text-balance text-ink lg:mb-20"
          />
          <PlanTable currency={currency} period={period} />
        </div>
      </section>

      <Estimate currency={currency} period={period} />

      <section
        id="questions"
        aria-label="Questions about the plans"
        // the wheel leaves to the right, away from the questions
        {...ringData({ at: "x:1.4 y:.9 r:.34 rot:-240 c:0 o:0", m: "x:1.5 y:.7 r:.4 rot:-240 c:0 o:0", lit: "all" })}
        className="relative gutter"
      >
        <div className="mx-auto max-w-[52rem]">
          <Title lines={["Before you ask."]} className="mb-10 text-center text-h2 text-ink lg:mb-14" />
          <Questions items={questions(currency)} />
        </div>
      </section>
    </>
  );
}
