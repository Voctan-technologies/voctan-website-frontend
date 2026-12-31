import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { CookieConsent } from "@/components/site/CookieConsent";
import { LogoPieces } from "@/components/site/LogoMotion";
import { Nav } from "@/components/site/Nav";
import { ScrollButton } from "@/components/site/ScrollButton";
import { site } from "@/lib/site";
import "./globals.css";

const sans = Instrument_Sans({ variable: "--font-instrument-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Voctan Display: our own capitals, drawn from the wordmark. Built by `npm run font`. */
const display = localFont({
  src: "./fonts/VoctanDisplay.woff2",
  variable: "--font-voctan-display",
  weight: "100 900",
  display: "swap",
  fallback: ["Instrument Sans", "ui-sans-serif", "system-ui", "sans-serif"],
});

const title = "Voctan: Speak once. Be heard in every Indian language.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Voctan" },
  description: site.description,
  applicationName: site.name,
  openGraph: { title, description: site.description, siteName: site.name, type: "website", url: "/" },
  twitter: { card: "summary", title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#f5f5f8",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable} antialiased`}
    >
      <body className="min-h-dvh bg-page font-sans text-ink">
        {/* without JavaScript nothing waits for a scroll animation */}
        <noscript>
          <style>
            {".gs-hide,[data-reveal],[data-line]{visibility:visible!important}[data-tone-fallback]{background:#2d2c35}"}
          </style>
        </noscript>
        <LogoPieces />
        <SmoothScroll />
        <Nav />
        {children}
        <ScrollButton />
        <CookieConsent />
      </body>
    </html>
  );
}
