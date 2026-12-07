import type { LegalDoc } from "./types";

const TBD = "*[to be disclosed later on]*";
const OPTIONAL = "Optional (Opt-In / Toggleable)";

/** Copied word for word from public/legal/voctan-cookie-policy.pdf. */
export const COOKIE_POLICY: LegalDoc = {
  title: "Cookie Policy",
  summary:
    "How Voctan uses cookies and browser storage, the six categories it may set, and how to accept, decline or change them at any time.",
  updated: "December 6, 2026",
  path: "/cookies",
  pdf: "/legal/voctan-cookie-policy.pdf",
  intro: [
    {
      p: "This Cookie Policy explains how **Voctan** (“we”, “us”, and “our”) uses cookies, browser local storage, session storage, and similar tracking technologies when you visit **https://voctan.com** or **https://voctan.in** (“Website”). It explains what these technologies are, why we use them, and your rights to control our use of them in accordance with applicable Indian data protection laws, including the **Digital Personal Data Protection Act, 2023 (“DPDP Act”)** and the **Information Technology Act, 2000**.",
    },
    {
      title: "Cookie Preference Center notice",
      note: "To accept, decline, or customize non-essential cookies based on their purpose, use the controls in the Cookie Preference Center banner on our Website. Your choices are saved in your browser’s local storage under the key `VOCTAN_COOKIE_CONSENT` for a maximum duration of **12 months**. Essential cookies cannot be disabled as they are strictly necessary to operate the Website securely.",
      action: "cookie-preferences",
    },
  ],
  sections: [
    {
      id: "what-are-cookies",
      title: "What Are Cookies & Local Storage Technologies?",
      blocks: [
        {
          p: "Cookies are small text files placed on your computer, smartphone, or tablet when you visit a website. Alongside cookies, modern web applications use browser **Local Storage** and **Session Storage** to maintain login sessions, store UI preferences, and remember your consent choices.",
        },
        {
          list: [
            {
              term: "First-Party Cookies",
              text: "Cookies and storage keys set directly by **voctan.com** or **voctan.in** to enable authentication, security, audio/video playback, and preference management.",
            },
            {
              term: "Third-Party Cookies",
              text: "Cookies set by external service providers (such as security, payment, analytics, or embedded media partners) to deliver specialized functionality on or through our Website.",
            },
          ],
        },
      ],
    },
    {
      id: "why-we-use-cookies",
      title: "Why We Use Cookies",
      blocks: [
        { p: "We use first-party and third-party cookies for the following reasons:" },
        {
          list: [
            {
              term: "Security & Core Functionality",
              text: "Authenticating signed-in users, protecting against cross-site request forgery (CSRF) and automated bot attacks, and keeping Studio, Streamer, and Live sessions stable.",
            },
            {
              term: "User Preferences",
              text: "Remembering your interface settings (such as dark/light theme and selected dubbing languages) and storing your cookie consent preferences.",
            },
            {
              term: "Performance, Analytics & Advertising (Optional / Consent-Based)",
              text: "Measuring site reliability, diagnosing playback or latency issues, and evaluating outreach campaigns where you have granted consent.",
            },
          ],
        },
      ],
    },
    {
      id: "categories",
      title: "Categories of Cookies Used on Voctan",
      blocks: [
        {
          p: `The cookies and storage technologies served through **voctan.com** and **voctan.in** fall into the six categories listed below. Specific third-party providers and cookie identifiers are currently finalized as ${TBD}:`,
        },
        {
          table: {
            head: ["Cookie Category", "Purpose & Functionality", "Provider / Technical Details", "Consent Status"],
            rows: [
              [
                "1. Essential / Strictly Necessary Cookies",
                "Strictly necessary to provide core Website functionality, access secure account areas, prevent CSRF/bot abuse, process payments, and store your cookie preference choices (`VOCTAN_COOKIE_CONSENT`).",
                `First-party (\`voctan.com\` / \`voctan.in\`); external providers ${TBD}`,
                "Always Active (Cannot be disabled)",
              ],
              [
                "2. Performance & Functionality Cookies",
                "Enhances Website performance and media playback (such as audio/video player state and UI theme preferences). Disabling these may impair video or studio preview features.",
                TBD,
                OPTIONAL,
              ],
              [
                "3. Analytics & Customization Cookies",
                "Collects aggregated usage metrics and session diagnostics to help us understand how visitors interact with Voctan and improve application stability.",
                TBD,
                OPTIONAL,
              ],
              [
                "4. Advertising & Attribution Cookies",
                "Measures marketing campaign effectiveness, prevents repetitive advertisements from reappearing, and attributes referrals across external platforms.",
                TBD,
                OPTIONAL,
              ],
              [
                "5. Social Networking Cookies",
                "Enables you to sign in using third-party social accounts or share Voctan pages and dubbed clips across social networking platforms.",
                TBD,
                OPTIONAL,
              ],
              [
                "6. Unclassified Cookies",
                "Newly introduced cookies or third-party embed storage keys currently undergoing classification with their respective providers.",
                TBD,
                OPTIONAL,
              ],
            ],
          },
        },
      ],
    },
    {
      id: "control",
      title: "How You Can Control Cookies",
      blocks: [
        { p: "You have full control over non-essential cookies on Voctan:" },
        {
          list: [
            {
              term: "Cookie Preference Center",
              text: "You can click **“Accept All”**, **“Decline All”**, or customize individual categories at any time via the Cookie Preference Center banner or footer link on **voctan.com** and **voctan.in**.",
            },
            {
              term: "Browser-Specific Scope",
              text: "Your cookie choices are stored locally in the specific browser you used to make them. They do not carry over to other devices, different browsers, or private/incognito windows, nor do they persist if you clear your browser storage.",
            },
            {
              term: "Browser-Level Controls",
              text: "You may configure your web browser (Google Chrome, Apple Safari, Mozilla Firefox, Microsoft Edge, or Opera) to block or delete cookies. Please note that blocking essential cookies will prevent you from logging in or using Voctan’s dubbing tools.",
            },
          ],
        },
      ],
    },
    {
      id: "other-tracking",
      title: "Other Tracking Technologies (Web Beacons & Pixels)",
      blocks: [
        {
          p: "In addition to cookies, we may use web beacons (also known as tracking pixels or clear gifs) in our emails or web pages to understand whether emails were delivered or opened and to measure technical performance. Declining non-essential cookies or disabling remote images in your email client restricts the operation of such beacons.",
        },
      ],
    },
    {
      id: "updates",
      title: "Updates, Governing Law & Contact Information",
      blocks: [
        {
          p: `**Policy Updates:** We may update this Cookie Policy from time to time as we integrate new tools, payment gateways, or analytics services, replacing ${TBD} placeholders with specific vendor disclosures. Changes take effect immediately upon posting on the Website.`,
        },
        {
          p: "**Governing Law:** This Cookie Policy is governed by and construed in accordance with the **laws of India**, with exclusive jurisdiction vested in the courts of **New Delhi, India**.",
        },
        {
          p: "**Contact Us:** If you have any questions about our use of cookies or tracking technologies, please email us at **support@voctan.com**.",
        },
      ],
    },
  ],
};
