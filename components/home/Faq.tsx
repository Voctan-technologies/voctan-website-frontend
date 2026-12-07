import { Plus } from "lucide-react";
import { Block, Title } from "@/components/ui/Section";
import { site } from "@/lib/site";

const FAQS = [
  {
    q: "Which languages does Voctan support?",
    a: "Hindi, Tamil, Bengali, Telugu, Kannada, Malayalam, Marathi, Gujarati, Punjabi and English. Hinglish, Hindi and English mixed in one sentence, is understood as one line.",
  },
  {
    q: "Is it really my voice?",
    a: "Yes. You record a short sample and give your consent, and the dub is spoken in a copy of your voice. Without that consent, no voice is copied.",
  },
  {
    q: "What can I use today?",
    a: "Voctan Studio, for recorded video, is in private beta. Streamer and Live, for live streams, are coming next. Request access and we will set you up.",
  },
  {
    q: "What happens to my videos and my voice?",
    a: "Uploads and dubs are deleted automatically after 24 hours unless you save them. A saved voice stays in your account until you delete it. The privacy policy has the details.",
  },
  {
    q: "What happens to the background music?",
    a: "It stays. The voice is separated from the music, dubbed, and mixed back in.",
  },
  {
    q: "Can I fix a line I don’t like?",
    a: "Yes. In Studio you can change the words of any line and have it voiced again, without redoing the whole video.",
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
          <Title lines={["Questions,", "answered."]} className="text-[clamp(2rem,4.2vw,3.4rem)] text-ink" />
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
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[1.06rem] font-medium text-ink">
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
