import { ringData, type RingStop } from "@/components/motion/ringBus";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { Steps } from "@/components/ui/Steps";
import { PRODUCT_LIST } from "@/lib/products";
import { footerLinks, legal, site } from "@/lib/site";
import { CookiePreferencesButton } from "./CookieConsent";
import { SiteLink } from "./Nav";
import { Socials } from "./Socials";
import { WordmarkWords } from "./WordmarkWords";

/** Where the voice ring fades away: it never shows over the closing card or the footer. */
const RING_OFF: RingStop = { at: "x:.5 y:.45 r:.7 c:0 o:0", m: "x:.5 y:.45 r:.9 c:0 o:0" };

/** The last call to action: a charcoal card of its own, with levels rising into the top-right corner. */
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
      className="relative gutter section-t"
    >
      <div className="charcoal relative mx-auto max-w-page overflow-clip rounded-[32px] text-center lg:rounded-[44px]">
        <Steps className="steps-corner absolute top-0 right-0" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 py-14 sm:px-10 sm:py-24 lg:py-28">
          <Title lines={["Let Your Content", "Speak Every", "Language."]} className="text-h1 text-white" />
          <p data-reveal className="mt-5 max-w-md text-lead text-pretty text-white/65">
            Tell us about your content and the audiences you want to reach. Get early access to Voctan and experience
            multilingual dubbing while preserving your voice.
          </p>
          <div data-reveal className="mt-8">
            <ButtonLink href="/contact" variant="light" arrow>
              Request Early Access
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-base font-semibold tracking-[-0.01em] text-white sm:text-title">{title}</p>
      <ul className="mt-3.5 space-y-2 text-caption text-white/70 sm:mt-5 sm:space-y-2.5 sm:text-sm">{children}</ul>
    </div>
  );
}

const link = "transition-colors hover:text-white";

/**
 * The end of every page, in two parts: the closing card, then a charcoal footer with round
 * shoulders that holds the link columns, the contact address and the wordmark from edge to
 * edge. Pages already about getting in touch (contact, policies) leave the card out. `ringOff`: where the ring fades then.
 */
export function Footer({ closing = true, ringOff = RING_OFF }: { closing?: boolean; ringOff?: RingStop }) {
  return (
    <div className="relative z-10">
      {closing ? <ClosingCard /> : null}

      <footer
        {...(closing ? {} : ringData(ringOff))}
        className="charcoal relative mt-12 overflow-clip rounded-t-[28px] sm:mt-16 sm:rounded-t-[32px] lg:mt-24 lg:rounded-t-[44px]"
      >
        <div className="gutter pt-12 sm:pt-16 lg:pt-20">
          <div className="mx-auto grid max-w-page grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-[1fr_1fr_1fr_1.6fr]">
            <Column title="Voctan">
              {footerLinks.map((item) => (
                <li key={item.label}>
                  <SiteLink href={item.href} className={link}>
                    {item.label}
                  </SiteLink>
                </li>
              ))}
            </Column>

            <Column title="Products">
              {PRODUCT_LIST.map((p) => (
                <li key={p.name}>
                  <SiteLink href="/solutions#products" className={link}>
                    {p.status.live ? p.title : `${p.title} (soon)`}
                  </SiteLink>
                </li>
              ))}
            </Column>

            <Column title="Legal">
              <li>
                <SiteLink href={legal.privacy} className={link}>
                  Privacy Policy
                </SiteLink>
              </li>
              <li>
                <SiteLink href={legal.terms} className={link}>
                  Terms of Use
                </SiteLink>
              </li>
              <li>
                <SiteLink href={legal.cookies} className={link}>
                  Cookie Policy
                </SiteLink>
              </li>
              <li>
                <CookiePreferencesButton className={`text-left sm:whitespace-nowrap ${link}`} />
              </li>
            </Column>

            <div className="col-span-3 lg:col-span-1">
              <p className="text-base font-semibold tracking-[-0.01em] text-white sm:text-title">Write to us</p>
              <p className="mt-3.5 max-w-xs sm:mt-5 text-sm leading-relaxed text-white/70">
                Early access, a privacy request or a question.
                <span className="block">A founder answers.</span>
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <ButtonLink href="/contact" variant="light" size="sm">
                  Contact us
                </ButtonLink>
                <ButtonLink href={`mailto:${site.email}`} variant="ghost-light" size="sm">
                  {site.email}
                </ButtonLink>
              </div>
              <Socials className="mt-6" />
            </div>
          </div>
        </div>

        {/* the wordmark in our languages, edge to edge; the names fly in from every side and become it */}
        <div aria-hidden className="gutter pt-10 sm:pt-16 lg:pt-24">
          <span className="mx-auto block max-w-page">
            <WordmarkWords />
          </span>
        </div>

        {/* on phones and tablets the bottom keeps room for the round scroll button, so it never covers the line */}
        <div className="gutter pt-5 pb-20 sm:pt-6 lg:pb-6">
          <div className="mx-auto flex max-w-page flex-col gap-1 font-mono text-[0.6875rem] tracking-[0.02em] text-white/50 uppercase sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-8 sm:gap-y-2 sm:text-xs sm:tracking-[0.04em]">
            <p>© 2026 Voctan Technologies. All rights reserved.</p>
            <p>Built in India</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
