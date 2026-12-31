"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { ALL_LANGUAGES } from "@/lib/languages";
import {
  digits,
  ENTERPRISE,
  minutesFor,
  minutesText,
  money,
  planFor,
  priceOf,
  type Currency,
  type Need,
  type Period,
} from "@/lib/pricing";
import "./pricing.css";

const SLIDERS: Array<{ id: keyof Need; label: string; min: number; max: number; unit: [string, string] }> = [
  { id: "videos", label: "Videos a month", min: 1, max: 20, unit: ["video", "videos"] },
  { id: "length", label: "Length of each", min: 1, max: 10, unit: ["minute", "minutes"] },
  { id: "languages", label: "Languages for each", min: 1, max: 10, unit: ["language", "languages"] },
];

const START: Need = { videos: 4, length: 5, languages: 3 };

/** The wheel does the sum: the minutes in its centre, and one name lit for each language. */
const ringOf = (need: Need): RingState => ({
  label: digits(minutesFor(need), "inr"),
  sub: "dubbed minutes",
  lit: ALL_LANGUAGES.slice(0, need.languages).map((l) => l.code),
});

/** Three sliders, and the plan that covers what they say. */
export function Estimate({ currency, period }: { currency: Currency; period: Period }) {
  const root = useRef<HTMLElement>(null);
  const [need, setNeed] = useState(START);
  const latest = useRef(need);

  useEffect(() => {
    if (root.current) liveRing(root.current, () => ringOf(latest.current));
  }, []);

  const change = (id: keyof Need, value: number) => {
    const next = { ...need, [id]: value };
    latest.current = next;
    setNeed(next);
    setRing(ringOf(next));
  };

  const plan = planFor(need);

  return (
    <section
      ref={root}
      id="estimate"
      aria-label="Which plan fits you"
      {...ringData({
        at: "x:.76 y:.52 r:.34 rot:-160 c:1",
        m: "x:.98 y:.08 r:.4 rot:-160 o:.3 c:0",
        label: digits(minutesFor(START), "inr"),
        sub: "dubbed minutes",
      })}
      className="relative gutter section-y"
    >
      <div className="mx-auto max-w-page">
        <div className="max-w-[36rem]">
          <Title lines={["Which plan", "fits you?"]} className="text-h2 text-ink" />

          <div data-reveal className="plan-shell mt-10 rounded-[2.25rem] p-2 lg:mt-12">
            <div className="space-y-6 rounded-[1.75rem] bg-white p-5 sm:p-8">
              {SLIDERS.map((s) => {
                const value = need[s.id];
                const said = `${value} ${s.unit[value === 1 ? 0 : 1]}`;
                return (
                  <label key={s.id} className="block">
                    <span className="flex items-baseline justify-between gap-4 text-ui">
                      <span className="font-medium text-ink">{s.label}</span>
                      <span className="text-muted tabular-nums">{said}</span>
                    </span>
                    <input
                      type="range"
                      min={s.min}
                      max={s.max}
                      value={value}
                      aria-valuetext={said}
                      onChange={(e) => change(s.id, Number(e.target.value))}
                      className="plan-range mt-2"
                      style={{ "--at": (value - s.min) / (s.max - s.min) } as CSSProperties}
                    />
                  </label>
                );
              })}
            </div>

            <div className="flex flex-col items-start gap-5 px-5 py-5 sm:px-8 sm:py-6">
              <p aria-live="polite">
                <span className="block text-sm text-muted tabular-nums">
                  {digits(minutesFor(need), "inr")} dubbed {minutesFor(need) === 1 ? "minute" : "minutes"} a month
                </span>
                <span className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
                  <span className="h-display text-h3 text-ink">{plan?.name ?? ENTERPRISE.name}</span>
                  {plan ? (
                    <span className="text-ui text-ink-soft">
                      {plan.isOnce
                        ? `${minutesText(plan)}, once`
                        : `${money(priceOf(plan, currency, period), currency)} a ${period}`}
                    </span>
                  ) : null}
                </span>
              </p>
              <ButtonLink href="/contact">{plan ? "Request Early Access" : "Talk to us"}</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
