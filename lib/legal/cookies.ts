import type { LegalDoc } from "./types";

const OPTIONAL = "Optional (Opt-In / Toggleable), off by default";
const ITEM_HEAD = ["Name", "Type", "Set by", "Purpose", "Duration"];

/**
 * Started word for word from public/legal/voctan-cookie-policy.pdf (December 6,
 * 2026), then revised to the owner's changes of December 11, 2026: three
 * categories, the actual items listed, "Allow All" wording. The PDF no longer
 * matches this page, so the page offers no download until a new one exists. Keep the categories in step with lib/consent.ts.
 */
export const COOKIE_POLICY: LegalDoc = {
  title: "Cookie Policy",
  summary:
    "How Voctan uses cookies and browser storage, the three categories it may use, and how to allow, decline or change them at any time.",
  updated: "December 11, 2026",
  path: "/cookies",
  intro: [
    {
      p: "This Cookie Policy explains how **Voctan** (“we”, “us”, and “our”) uses cookies, browser local storage, session storage, and similar tracking technologies when you visit **https://voctan.com** or **https://voctan.in** (“Website”). It explains what these technologies are, why we use them, and your rights to control our use of them in accordance with applicable Indian data protection laws, including the **Digital Personal Data Protection Act, 2023 (“DPDP Act”)** and the **Information Technology Act, 2000**.",
    },
    {
      p: "**The website pages themselves set no cookies.** They keep only your cookie choice in your browser’s local storage, and the Voctan app sets one cookie to keep you signed in.",
    },
    {
      title: "Cookie Preference Center notice",
      note: "To allow, decline, or customize non-essential cookies based on their purpose, use the controls in the Cookie Preference Center banner on our Website. Your choices are saved in your browser’s local storage under the key `VOCTAN_COOKIE_CONSENT` for a maximum duration of **12 months**. Essential cookies cannot be disabled as they are strictly necessary to operate the Website securely.",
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
        { p: "We use first-party cookies and browser storage for the following reasons:" },
        {
          list: [
            {
              term: "Security & Core Functionality",
              text: "Authenticating signed-in users, protecting against automated bot attacks, and keeping Studio, Streamer, and Live sessions stable.",
            },
            {
              term: "User Preferences",
              text: "Storing your cookie consent preferences and, if you allow Functional storage, remembering your interface settings (such as selected dubbing languages).",
            },
            {
              term: "Analytics (Optional / Consent-Based)",
              text: "Measuring site reliability and diagnosing playback or latency issues, only where you have granted consent. We don’t use any analytics today.",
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
          p: "The cookies and storage technologies served through **voctan.com** and **voctan.in** fall into the three categories listed below. Each item we use is listed in the sections that follow.",
        },
        {
          table: {
            head: ["Cookie Category", "Purpose & Functionality", "Consent Status"],
            rows: [
              [
                "1. Strictly Necessary",
                "Needed to run the Website securely, keep you signed in to the Voctan app, and store your cookie preference choices (`VOCTAN_COOKIE_CONSENT`).",
                "Always Active (Cannot be disabled)",
              ],
              [
                "2. Functional",
                "Remembers your settings in the Voctan app, such as your last-used languages. Without it, the app still works but forgets your settings.",
                OPTIONAL,
              ],
              [
                "3. Analytics",
                "Would help us understand how the Website is used. We don’t use any analytics today.",
                OPTIONAL,
              ],
            ],
          },
        },
      ],
    },
    {
      id: "strictly-necessary",
      title: "Strictly Necessary Cookies & Storage",
      blocks: [
        {
          p: "These are always on. They are needed for the Website and the Voctan app to work securely, and they cannot be switched off in the Cookie Preference Center. If you block them in your browser, signing in will not work.",
        },
        {
          table: {
            head: ITEM_HEAD,
            rows: [
              [
                "`VOCTAN_COOKIE_CONSENT`",
                "Local storage",
                "www.voctan.com",
                "Remembers the visitor’s cookie choice",
                "12 months",
              ],
              [
                "`__Host-voctan_session`",
                "Cookie (HttpOnly, Secure, SameSite=Lax)",
                "api.voctan.com",
                "Keeps the user signed in to the app; holds only a signed account/session code, no personal data or credit balance",
                "7 days, or until sign-out",
              ],
            ],
          },
        },
        {
          p: "When paid plans launch, our payment partner (e.g. Razorpay) may set its own cookies during checkout only, to complete payment and prevent fraud. We’ll name them here before payments go live.",
        },
      ],
    },
    {
      id: "functional",
      title: "Functional Cookies & Storage",
      blocks: [
        {
          p: "These are optional and off by default. They make the Voctan app more convenient but are not needed for it to work; without them, the app simply forgets your settings.",
        },
        {
          table: {
            head: ITEM_HEAD,
            rows: [
              [
                "`VOCTAN_DUB_PREFS` *(when introduced)*",
                "Local storage",
                "www.voctan.com",
                "Remembers last-used languages in the dub app",
                "12 months",
              ],
            ],
          },
        },
      ],
    },
    {
      id: "analytics",
      title: "Analytics Cookies",
      blocks: [
        {
          p: "We don’t use any analytics today. If we add any, we’ll list it here first and keep it off until you allow it.",
        },
      ],
    },
    {
      id: "what-we-dont-use",
      title: "What We Don’t Use",
      blocks: [
        {
          p: "We don’t use advertising cookies, social media cookies, cross-site tracking, or tracking pixels in our emails, and we don’t sell your data.",
        },
      ],
    },
    {
      id: "not-cookies",
      title: "Things That Are Not Cookies",
      blocks: [
        {
          list: [
            {
              term: "Page caching",
              text: "Page caching by our host (Vercel) and your browser stores website files, not personal data.",
            },
            {
              term: "Download links",
              text: "Download links for your files are short-lived private links, not cookies.",
            },
            {
              term: "IP addresses",
              text: "IP addresses used for security and rate limits are covered in our Privacy Policy.",
            },
          ],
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
              text: "You can click **“Allow All”**, **“Decline All”**, or customize individual categories at any time via the Cookie Preference Center banner or footer link on **voctan.com** and **voctan.in**.",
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
      id: "updates",
      title: "Updates, Governing Law & Contact Information",
      blocks: [
        {
          p: "**Policy Updates:** We may update this Cookie Policy from time to time as we integrate new tools, payment gateways, or analytics services, and we will list each new item here before we use it. Changes take effect immediately upon posting on the Website. If we ever add a new optional category, we’ll ask for your consent again.",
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
