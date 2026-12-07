import { ringData } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { Topo } from "@/components/ui/Topo";
import { legal, site } from "@/lib/site";
import { CookiePreferencesButton } from "./CookieConsent";
import { Wordmark } from "./Logo";
import { SiteLink } from "./Nav";

const COLUMNS = [
  {
    title: "Products",
    links: [
      { label: "Voctan Studio", href: "/industries#products" },
      { label: "Voctan Streamer", href: "/industries#products" },
      { label: "Voctan Live", href: "/industries#products" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "How it works", href: "/industries#how" },
      { label: "Industries", href: "/industries#industries" },
      { label: "FAQ", href: "/#faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: legal.privacy },
      { label: "Cookie Policy", href: legal.cookies },
    ],
  },
];

/** The last call to action, on a soft charcoal card, with a small cut-paper contour in the corner. */
function ClosingCard() {
  return (
    <section
      id="contact"
      aria-label="Get started"
      {...ringData({
        at: "x:.5 y:.45 r:.7 rot:-680 c:0 o:0",
        m: "x:.5 y:.45 r:.9 o:0 c:0",
        lit: "all",
      })}
      className="relative px-2.5 pt-10 sm:px-4"
    >
      <div className="charcoal relative mx-auto max-w-[1380px] overflow-hidden rounded-[32px] text-center lg:rounded-[44px]">
        <div
          aria-hidden
          className="frame-lines frame-lines-light absolute inset-y-0 left-0 w-1/2"
        />
        <Topo className="absolute -top-[210px] -right-[170px] size-[400px] sm:-top-[260px] sm:-right-[200px] sm:size-[520px]" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 py-28 sm:px-10 sm:py-36">
          <Title
            lines={["Let every viewer", "hear you in", "their language."]}
            className="text-[clamp(2.1rem,4.8vw,4.2rem)] text-white"
          />
          <p
            data-reveal
            className="mt-7 max-w-md text-[1.05rem] leading-relaxed text-pretty text-white/65"
          >
            Tell us what you publish and who watches it. We will send you a dub
            in your own voice.
          </p>
          <div
            data-reveal
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <ButtonLink href="/contact" variant="light" arrow>
              Request early access
            </ButtonLink>
            <ButtonLink href={`mailto:${site.email}`} variant="ghost-light">
              {site.email}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The closing card, then a light footer on the page's own background. Pages
 * that are already about getting in touch (contact, policies) leave the card
 * out; then the footer itself is where the voice ring fades away.
 */
export function Footer({ closing = true }: { closing?: boolean }) {
  return (
    <div className="relative z-10">
      {closing ? <ClosingCard /> : null}

      <footer
        {...(closing
          ? {}
          : ringData({
              at: "x:.5 y:.45 r:.7 c:0 o:0",
              m: "x:.5 y:.45 r:.9 c:0 o:0",
            }))}
        className={cn(
          "relative overflow-hidden px-5 sm:px-10 lg:px-14",
          closing ? "pt-20" : "border-t border-ink/8 pt-16",
        )}
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-12 lg:grid-cols-[1.3fr_2fr]">
            <div>
              <SiteLink href="/#top" className="text-ink">
                <Wordmark className="h-6" />
              </SiteLink>
              <p className="mt-5 max-w-xs leading-relaxed text-pretty text-muted">
                Dubbing for videos, classes and live streams, in the speaker’s
                own voice.
              </p>
              <p className="eyebrow mt-6 flex gap-5 text-faint">
                {site.domains.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </p>
            </div>

            <nav
              aria-label="Footer"
              className="grid grid-cols-2 gap-8 sm:grid-cols-3"
            >
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <h2 className="eyebrow text-faint">{col.title}</h2>
                  <ul className="mt-4 space-y-3">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <SiteLink
                          href={link.href}
                          className="text-ink-soft transition-colors hover:text-ink"
                        >
                          {link.label}
                        </SiteLink>
                      </li>
                    ))}
                    {col.title === "Legal" ? (
                      <li>
                        <CookiePreferencesButton className="text-ink-soft transition-colors hover:text-ink" />
                      </li>
                    ) : null}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="eyebrow mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-6 text-faint">
            <p>© 2026 Voctan</p>
            <p>Made in India, for every Indian language</p>
          </div>
        </div>
      </footer>

      {/* the oversized wordmark that closes the page: white on charcoal, as wide as the closing card */}
      <div aria-hidden className="mt-10 px-2.5 pb-2.5 sm:px-4 sm:pb-4">
        <div className="charcoal mx-auto max-w-[1380px] rounded-[24px] px-6 py-8 sm:rounded-[32px] sm:px-12 sm:py-12 lg:rounded-[44px] lg:px-16 lg:py-16">
          <span className="wordmark mx-auto block w-full max-w-[1240px]" />
        </div>
      </div>
    </div>
  );
}
