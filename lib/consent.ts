/*
  Cookie consent, as described in the Voctan Cookie Preferences Notice:
  choices live in this browser's localStorage under VOCTAN_COOKIE_CONSENT
  for at most 12 months. Essential cookies are always on.

  Anything that sets a non-essential cookie later (analytics, ads, social
  embeds) must check `hasConsent(category)` first, and can listen for the
  `voctan:consent` event to start once the visitor allows it.
*/

export const CONSENT_KEY = "VOCTAN_COOKIE_CONSENT";
export const CONSENT_EVENT = "voctan:consent";
export const OPEN_PREFERENCES_EVENT = "voctan:open-cookie-preferences";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export type Category = "performance" | "analytics" | "advertising" | "social" | "unclassified";

export const CATEGORIES: Array<{ id: Category | "essential"; name: string; text: string }> = [
  {
    id: "essential",
    name: "Strictly necessary",
    text: "Needed for the site to work: secure account areas, sign-in sessions, protection against forged requests, and remembering these choices.",
  },
  {
    id: "performance",
    name: "Performance and functionality",
    text: "Make the site faster and more useful. Without them, some features, such as dubbing players and theme preferences, may not work.",
  },
  {
    id: "analytics",
    name: "Analytics and customization",
    text: "Help us understand how the site is used, measure our outreach and shape the site around you.",
  },
  {
    id: "advertising",
    name: "Advertising",
    text: "Make ads more relevant to you, stop the same ad from repeating, and make sure ads display properly.",
  },
  {
    id: "social",
    name: "Social networking",
    text: "Let you share pages and dubbed previews on social networks. They may also be used for advertising.",
  },
  {
    id: "unclassified",
    name: "Unclassified",
    text: "Cookies we are still classifying with the help of their providers.",
  },
];

export type Choices = Record<Category, boolean>;

export type Consent = {
  version: 1;
  essential: true;
  choices: Choices;
  savedAt: string;
  expiresAt: string;
};

export const NONE: Choices = { performance: false, analytics: false, advertising: false, social: false, unclassified: false };
export const ALL: Choices = { performance: true, analytics: true, advertising: true, social: true, unclassified: true };

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as Consent;
    if (c.version !== 1 || Date.parse(c.expiresAt) < Date.now()) return null;
    return c;
  } catch {
    return null;
  }
}

export function saveConsent(choices: Choices): Consent {
  const now = Date.now();
  const consent: Consent = {
    version: 1,
    essential: true,
    choices,
    savedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + MAX_AGE_MS).toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {
    // storage blocked: the choice still applies for this page view
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function hasConsent(category: Category): boolean {
  return readConsent()?.choices[category] ?? false;
}
