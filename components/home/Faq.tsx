import { Questions } from "@/components/ui/Questions";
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
    a: "Uploaded files and generated dubs are deleted within 30 days at most, depending on your plan, unless you choose to save them, in accordance with our data-retention policy.",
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
    a: "Yes. Open the dub, change the words of any line, and only that line is spoken again. It is free on every paid plan.",
  },
];

export function Faq() {
  return (
    <Block
      id="faq"
      label="Frequently asked questions"
      ring={{ at: "x:.76 y:1.3 r:.3 rot:-560 c:0 o:0", m: "x:.92 y:1.2 r:.45 c:0 o:0", lit: "all" }}
    >
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
        <div>
          <Title lines={["Questions,", "answered."]} className="text-h2 text-ink" />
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
          <Questions items={FAQS} />
        </div>
      </div>
    </Block>
  );
}
