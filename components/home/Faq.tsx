import { Plus } from "lucide-react";
import { Block, Title } from "@/components/ui/Section";
import { site } from "@/lib/site";

const FAQS = [
  {
    q: "Which languages does Voctan support?",
    a: "Voctan is designed to support major Indian languages, including Hindi, Tamil, Telugu, Bengali, Kannada, Malayalam, Marathi, Gujarati and Punjabi, along with English.",
  },
  {
    q: "How does voice preservation work?",
    a: "Voctan uses a voice sample with the speaker’s explicit consent to create dubbed audio that retains their voice identity.",
  },
  {
    q: "Which Voctan features are currently available?",
    a: "Voctan Studio is currently in private beta. Voctan for Streamers and Voctan Live are planned features and will be announced as they become available.",
  },
  {
    q: "What happens to my uploaded videos and audio?",
    a: "Uploaded files and generated dubs are deleted after 30 days unless you choose to save them, in accordance with our data-retention policy.",
  },
  {
    q: "Can I delete my saved voice profile?",
    a: "Yes. You can request deletion of your saved voice profile and associated data.",
  },
  {
    q: "Does Voctan preserve background music?",
    a: "Voctan aims to retain the original background audio, including music, while replacing the spoken audio with the dubbed version.",
  },
  {
    q: "Can I edit a specific line without processing the entire video again?",
    a: "Yes. You can make line-level adjustments to refine specific sections without regenerating the entire video.",
  },
];

export function Faq() {
  return (
    <Block
      id="faq"
      label="Frequently asked questions"
      ring={{ at: "x:.07 y:.97 r:.42 rot:-560 c:0", m: "x:.95 y:.97 r:.45 o:.25 c:0", lit: "all" }}
    >
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <Title quiet={1} lines={["Questions,", "answered."]} className="text-h2 text-ink" />
          <p data-reveal className="mt-5 max-w-sm leading-relaxed text-muted">
            Anything else? Write to{" "}
            <a
              href={`mailto:${site.email}`}
              className="font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
            >
              {site.email}
            </a>{" "}
            and a founder will answer.
          </p>
        </div>

        <div>
          <div data-reveal className="divide-y divide-ink/[0.08] border-y border-ink/[0.08]">
            {FAQS.map((item) => (
              <details key={item.q} className="faq group">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-lead font-medium text-ink">
                  {item.q}
                  <span className="faq-icon grid size-8 flex-none place-items-center rounded-full bg-white text-ink ring-1 ring-ink/8 transition-all duration-300 group-hover:bg-violet-100">
                    <Plus aria-hidden className="size-4" />
                  </span>
                </summary>
                <p className="max-w-xl pr-12 pb-6 leading-relaxed text-pretty text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </Block>
  );
}
