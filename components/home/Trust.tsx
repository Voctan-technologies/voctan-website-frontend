"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ShieldCheck, Tag, Timer } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { setRing } from "@/components/motion/ringBus";
import { Block, SectionHead } from "@/components/ui/Section";
import { legal } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const RULES = [
  {
    icon: ShieldCheck,
    title: "Consent Comes First",
    text: "Voice cloning is initiated only after the speaker has provided explicit consent.",
    ring: { label: "Consent", sub: "kept on record" },
  },
  {
    icon: Tag,
    title: "Transparent AI Labelling",
    text: "AI-generated dubbed content is clearly identified.",
    ring: { label: "Labelled", sub: "AI-dubbed by Voctan" },
  },
  {
    icon: Timer,
    title: "Your Data, Your Control",
    text: "Uploaded content and generated dubs follow our stated data-retention policy. Saved voice profiles remain under your control.",
    ring: { label: "30 days", sub: "then deleted" },
  },
];

/** The rules, on the left. The ring moves to the right and names each rule as it passes. */
export function Trust() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((row, i) => {
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => self.isActive && setRing({ ...RULES[i].ring, lit: ["hi"] }),
        });
      });
    },
    { scope: root },
  );

  return (
    <Block
      id="trust"
      label="Trust"
      ring={{
        at: "x:.76 y:.5 r:.3 rot:-450 c:1",
        m: "x:.92 y:.5 r:.45 o:.22 c:0",
        label: "Yours",
        sub: "your voice",
        lit: "hi",
      }}
    >
      <div ref={root} className="max-w-[600px]">
        <SectionHead
          layout="stack"
          lines={["Your Voice.", "Your Identity.", "Your Control."]}
          lead="Copying a voice is a serious thing. These rules are part of how Voctan works, not settings you can turn off."
        />

        <ul className="mt-10 space-y-3 lg:mt-12">
          {RULES.map((rule) => (
            <li
              key={rule.title}
              data-rule
              data-reveal
              className="flex items-start gap-4 rounded-[22px] border border-white bg-white/80 p-5 shadow-soft backdrop-blur-xl"
            >
              <span className="charcoal grid size-11 flex-none place-items-center rounded-2xl">
                <rule.icon aria-hidden className="size-5" />
              </span>
              <div>
                <h3 className="text-title font-semibold tracking-[-0.01em] text-ink">{rule.title}</h3>
                <p className="mt-1 leading-relaxed text-pretty text-muted">{rule.text}</p>
              </div>
            </li>
          ))}
        </ul>

        <Link
          data-reveal
          href={legal.privacy}
          className="group mt-8 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-base font-medium text-ink transition-colors hover:border-ink"
        >
          Read the privacy policy
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </Block>
  );
}
