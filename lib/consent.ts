/*
  Cookie consent, as described in the Cookie Policy (/cookies): choices live
  in this browser's localStorage under VOCTAN_COOKIE_CONSENT for at most
  12 months. Strictly necessary items are always on; Functional and
  Analytics are optional and off until the visitor allows them.

  Settings of the dub app live under VOCTAN_DUB_PREFS. They, and anything
  optional added later, must check `hasConsent(category)` first, and can listen for the
  `voctan:consent` event to start once the visitor allows it.

  VERSION goes up whenever the categories change. A stored choice from an
  older version (or anything that doesn't parse) reads as "no choice yet",
  so the visitor is asked again.
*/

export const CONSENT_KEY = "VOCTAN_COOKIE_CONSENT";
/** Settings of the dub app. Only stored while Functional is allowed. */
export const PREFS_KEY = "VOCTAN_DUB_PREFS";
export const CONSENT_EVENT = "voctan:consent";
export const OPEN_PREFERENCES_EVENT = "voctan:open-cookie-preferences";
/** 1: six categories (December 6, 2026). 2: strictly necessary, functional, analytics. */
const VERSION = 2;
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export type Category = "functional" | "analytics";

export const CATEGORIES: Array<{ id: Category | "essential"; name: string; text: string }> = [
  {
    id: "essential",
    name: "Strictly necessary",
    text: "Keeps the site secure, keeps you signed in to the app, and remembers these choices.",
  },
  {
    id: "functional",
    name: "Functional",
    text: "Remembers your settings in the app, such as your last-used languages.",
  },
  {
    id: "analytics",
    name: "Analytics",
    text: "Helps us understand how the site is used. We don’t use any analytics today.",
  },
];

export type Choices = Record<Category, boolean>;

export type Consent = {
  version: typeof VERSION;
  essential: true;
  choices: Choices;
  savedAt: string;
  expiresAt: string;
};

export const NONE: Choices = { functional: false, analytics: false };
export const ALL: Choices = { functional: true, analytics: true };

/** The saved choice, or null if there is none, it has expired, or it was made under older categories. */
export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const c: unknown = JSON.parse(raw);
    if (!c || typeof c !== "object") return null;
    const { version, choices, savedAt, expiresAt } = c as Record<string, unknown>;
    if (version !== VERSION || typeof expiresAt !== "string" || !(Date.parse(expiresAt) > Date.now())) return null;
    const picked = choices && typeof choices === "object" ? (choices as Record<string, unknown>) : {};
    return {
      version: VERSION,
      essential: true,
      choices: { functional: picked.functional === true, analytics: picked.analytics === true },
      savedAt: typeof savedAt === "string" ? savedAt : "",
      expiresAt,
    };
  } catch {
    return null;
  }
}

export function saveConsent(choices: Choices): Consent {
  const now = Date.now();
  const consent: Consent = {
    version: VERSION,
    essential: true,
    choices: { functional: choices.functional, analytics: choices.analytics },
    savedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + MAX_AGE_MS).toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    if (!choices.functional) window.localStorage.removeItem(PREFS_KEY);
  } catch {
    // storage blocked: the choice still applies for this page view
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: consent }));
  return consent;
}

export function hasConsent(category: Category): boolean {
  return readConsent()?.choices[category] ?? false;
}
