import { ringData } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { Steps } from "@/components/ui/Steps";
import { legal, navLinks, site } from "@/lib/site";
import { CookiePreferencesButton } from "./CookieConsent";
import { Wordmark } from "./Logo";
import { SiteLink } from "./Nav";

/** The last call to action, on a soft charcoal card, with levels rising into the top-right corner. */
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
        <div aria-hidden className="frame-lines frame-lines-light absolute inset-y-0 left-0 w-1/2" />
        <Steps className="steps-corner absolute top-0 right-0" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-6 py-20 sm:px-10 sm:py-24 lg:py-28">
          <Title lines={["Let Your Content", "Speak Every", "Language."]} className="text-h1 text-white" />
          <p data-reveal className="mt-5 max-w-md text-lead text-pretty text-white/65">
            Tell us about your content and the audiences you want to reach. Get early access to Voctan and experience
            multilingual dubbing while preserving your voice.
          </p>
          <div data-reveal className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink href="/contact" variant="light" arrow>
              Request Early Access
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
        className={cn("relative gutter section-t overflow-hidden", !closing && "border-t border-ink/8")}
      >
        <div className="mx-auto max-w-page">
          <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
            <div>
              <SiteLink href="/#top" className="text-ink">
                <Wordmark className="h-6" />
              </SiteLink>
              <p className="mt-5 max-w-xs leading-relaxed text-pretty text-muted">
                Your Content. Your Voice. Without Language Barriers.
              </p>
            </div>

            <nav aria-label="Footer">
              <ul className="flex flex-wrap gap-x-8 gap-y-3 text-base">
                {navLinks.map((link) => (
                  <li key={link.label}>
                    <SiteLink href={link.href} className="text-ink-soft transition-colors hover:text-ink">
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-4 border-t border-ink/10 pt-6 text-sm text-faint sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Voctan Technologies. All rights reserved. Built in India.</p>
            <ul aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
              <li>
                <SiteLink href={legal.privacy} className="transition-colors hover:text-ink">
                  Privacy Policy
                </SiteLink>
              </li>
              <li>
                <SiteLink href={legal.terms} className="transition-colors hover:text-ink">
                  Terms of Use
                </SiteLink>
              </li>
              <li>
                <SiteLink href={legal.cookies} className="transition-colors hover:text-ink">
                  Cookie Policy
                </SiteLink>
              </li>
              <li>
                <CookiePreferencesButton className="text-left whitespace-nowrap transition-colors hover:text-ink" />
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* the oversized wordmark that closes the page: faint white on a dark band from edge to edge, fading out at the bottom */}
      <div aria-hidden className="mt-10 gutter bg-[linear-gradient(to_bottom,#2d2c35,#1c1b22)] pt-12 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-page [mask-image:linear-gradient(to_bottom,#000_15%,transparent_95%)]">
          <span className="wordmark block w-full text-white/[0.1]" />
        </div>
      </div>
    </div>
  );
}
