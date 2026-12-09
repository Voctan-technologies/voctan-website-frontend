/** The contact form's choices and limits, shared by the form and the server action that sends it. */

export const TOPICS = [
  { id: "access", label: "Early access" },
  { id: "privacy", label: "Privacy request" },
  { id: "other", label: "Something else" },
] as const;
export type Topic = (typeof TOPICS)[number]["id"];

export const PUBLISH = ["Classes or courses", "Live streams", "Videos", "Something else"];

/** The rights listed in the privacy policy, section 8. */
export const REQUESTS = ["Access or correction", "Deletion or consent withdrawal", "Nomination", "A grievance"];

export const LIMITS = { name: 100, email: 254, phone: 20, org: 120, message: 4000 };

export type ContactInput = {
  topic: Topic;
  name: string;
  email: string;
  /** ISO country code for the phone number (lib/dialCodes), e.g. "IN". */
  country: string;
  /** The number without the country code, as typed. */
  phone: string;
  org: string;
  publish: string[];
  /** Language codes, see lib/languages. */
  langs: string[];
  request: string;
  message: string;
  /** Honeypot: people never see this field, bots fill it in. */
  website: string;
  /** When the form appeared (ms), to spot instant bot submissions. */
  startedAt: number;
};

/** `fallback`: sending failed on our side, so offer the visitor their own email app instead. */
export type ContactResult = { ok: true } | { ok: false; error: string; fallback?: boolean };

export const isEmail = (v: string) => v.length <= LIMITS.email && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(v);
