/**
 * The plans, as the Pricing page shows them. The decisions behind the numbers are in the
 * backend repo, docs/business/pricing-model.md, section 1: change a price there first, then here. This repo is
 * public, so our own costs never go in this file.
 */
export type Currency = "inr" | "usd";
export type Period = "month" | "year";

/** `isSoon`: promised with the plan, but not built yet. It gets a "Soon" mark until it ships. */
export type Point = { text: string; isSoon?: boolean };

export type Plan = {
  id: "free" | "starter" | "creator" | "pro";
  name: string;
  /** who it is for, in one line */
  who: string;
  /** for one month */
  price: Record<Currency, number>;
  /** dubbed minutes: every month, or only once on Free */
  minutes: number;
  isOnce?: boolean;
  /** what those minutes are enough for: videos x length x languages has to fit in them */
  enoughFor: string;
  /** the longest video, in minutes */
  longest: number;
  /** languages one video can be dubbed into */
  languages: number;
  /** the plan we want most people on */
  isPick?: boolean;
  /** the plan whose features this one has too */
  above?: string;
  points: Point[];
};

/** Captions burned into the picture, lit word by word. A premium feature: every paid plan has it, Free does not. */
const CAPTIONS: Point = { text: "Word-by-word captions", isSoon: true };
const EDIT: Point = { text: "Edit any line for free", isSoon: true };

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    who: "To hear yourself in a new language.",
    price: { inr: 0, usd: 0 },
    minutes: 100 / 60, // 100 credits
    isOnce: true,
    enoughFor: "One 90-second video in one language",
    longest: 2,
    languages: 1,
    points: [
      { text: "The speaker’s own voice" },
      { text: "Music and sounds kept" },
      { text: "1 language per video" },
      { text: "720p with Voctan watermark" },
    ],
  },
  {
    id: "starter",
    name: "Starter",
    who: "For your first dubbed videos.",
    price: { inr: 499, usd: 7 },
    minutes: 15,
    enoughFor: "Three 5-minute videos in one language",
    longest: 5,
    languages: 2,
    above: "Free",
    points: [{ text: "2 languages per video" }, { text: "No watermark" }, CAPTIONS, EDIT],
  },
  {
    id: "creator",
    name: "Creator",
    who: "For people who publish every week.",
    price: { inr: 1499, usd: 19 },
    minutes: 60,
    enoughFor: "Four 5-minute videos in three languages",
    longest: 5,
    languages: 5,
    isPick: true,
    above: "Starter",
    points: [{ text: "5 languages per video" }, { text: "Names and brands kept right" }],
  },
  {
    id: "pro",
    name: "Pro",
    who: "For channels that speak to all of India.",
    price: { inr: 3999, usd: 49 },
    minutes: 200,
    enoughFor: "Eight 5-minute videos in five languages",
    longest: 5,
    languages: 5,
    above: "Creator",
    points: [
      { text: "5 languages per video" },
      { text: "Email support" },
      { text: "Your voices saved", isSoon: true },
      { text: "First in the queue" },
    ],
  },
];

/** Has no price on the site: the author wants its details only. */
export const ENTERPRISE = {
  name: "Enterprise",
  details: [
    { title: "Minutes that fit", text: "From 2,000 dubbed minutes a month. We agree the video length with you." },
    { title: "Languages that fit", text: "We agree with you how many languages each video gets." },
    { title: "Help to get started", text: "We set up your accounts, your glossary and your first videos." },
    { title: "A service promise", text: "How fast we answer, and how much downtime is allowed, in writing." },
    { title: "One shared glossary", text: "Names, brands and terms stay right in every video your team makes." },
    { title: "Files kept as you need", text: "You say how long finished videos stay ready to download." },
    { title: "Team seats", text: "Everyone on one account, with one bill.", isSoon: true },
    { title: "Servers set aside", text: "Your large batches never wait behind anyone else.", isSoon: true },
  ] as Array<{ title: string; text: string; isSoon?: boolean }>,
};

/** "60 minutes", and "1 min 40 s" where the minutes are not whole. */
export function minutesText({ minutes }: Plan) {
  const seconds = Math.round((minutes % 1) * 60);
  return seconds ? `${Math.floor(minutes)} min ${seconds} s` : `${minutes} minutes`;
}

/** What someone wants to dub in a month. */
export type Need = { videos: number; length: number; languages: number };
export const minutesFor = (n: Need) => n.videos * n.length * n.languages;

/** The smallest plan that covers it. None: that is Enterprise. */
export const planFor = (n: Need) =>
  PLANS.find((p) => minutesFor(n) <= p.minutes && n.length <= p.longest && n.languages <= p.languages);

/** Pay for this many months, get twelve. */
const PAID_MONTHS = 10;

/** What the plan costs for the whole period. */
export const priceOf = (plan: Plan, currency: Currency, period: Period) =>
  plan.price[currency] * (period === "year" ? PAID_MONTHS : 1);

/** What one dubbed minute comes to, rounded: rupees to the rupee, dollars to the cent. */
export function perMinute(plan: Plan, currency: Currency, period: Period) {
  const each = priceOf(plan, currency, period) / (plan.minutes * (period === "year" ? 12 : 1));
  return currency === "inr" ? money(Math.round(each), currency) : `$${(Math.round(each * 100) / 100).toFixed(2)}`;
}

export const SIGN: Record<Currency, string> = { inr: "₹", usd: "$" };
/** 1499 as "1,499". Rupees are grouped the Indian way: 1,00,000. */
export const digits = (n: number, currency: Currency) =>
  new Intl.NumberFormat(currency === "inr" ? "en-IN" : "en-US").format(n);
export const money = (n: number, currency: Currency) => SIGN[currency] + digits(n, currency);

/** One row of the comparison. A cell is a tick, a gap, or a few words; the last one is Enterprise. */
export type Row = {
  label: string;
  /** what it means, where the name does not say it */
  note?: string;
  isSoon?: boolean;
  cells: [string | boolean, string | boolean, string | boolean, string | boolean, string | boolean];
};

export const COMPARE: Array<{ title: string; rows: Row[] }> = [
  {
    title: "What you can dub",
    rows: [
      {
        label: "Dubbed minutes",
        note: "One minute of video in one language",
        cells: ["1 min 40 s, once", "15 a month", "60 a month", "200 a month", "2,000+ a month"],
      },
      { label: "Longest video", cells: ["2 min", "5 min", "5 min", "5 min", "Custom"] },
      { label: "Languages per video", cells: ["1", "2", "5", "5", "Custom"] },
    ],
  },
  {
    title: "How it sounds and looks",
    rows: [
      { label: "The speaker’s own voice", note: "Only with their consent", cells: [true, true, true, true, true] },
      { label: "Music and sounds kept", note: "Only the speech is replaced", cells: [true, true, true, true, true] },
      { label: "No watermark", cells: [false, true, true, true, true] },
      {
        label: "Word-by-word captions",
        note: "Each word lights up as it is said",
        isSoon: true,
        cells: [false, true, true, true, true],
      },
      { label: "Video quality", cells: ["Up to 720p", "As uploaded", "As uploaded", "As uploaded", "As uploaded"] },
    ],
  },
  {
    title: "Getting it right",
    rows: [
      {
        label: "Glossary",
        note: "Names and brands that must not change",
        cells: [false, false, true, true, "Shared"],
      },
      {
        label: "Edit any line for free",
        note: "Only that line is spoken again",
        isSoon: true,
        cells: [false, true, true, true, true],
      },
      {
        label: "Saved voices",
        note: "The same voice in every video",
        isSoon: true,
        cells: [false, false, false, true, true],
      },
    ],
  },
  {
    title: "Service",
    rows: [
      { label: "Files kept", cells: ["3 days", "14 days", "14 days", "30 days", "Custom"] },
      { label: "Email support", cells: [false, false, false, true, true] },
      { label: "First in the queue", cells: [false, false, false, true, true] },
      { label: "Onboarding and a service promise", cells: [false, false, false, false, true] },
      { label: "Team seats", isSoon: true, cells: [false, false, false, false, true] },
      { label: "Servers set aside for you", isSoon: true, cells: [false, false, false, false, true] },
    ],
  },
];

/** The questions about paying, at the end of the page. */
export const questions = (currency: Currency) => [
  {
    q: "What is a dubbed minute?",
    a: "One minute of video in one language. A 4-minute video into Hindi and Tamil uses 8 dubbed minutes.",
  },
  {
    q: "What if I need more minutes?",
    a: `Add 10 minutes for ${money(currency === "inr" ? 349 : 5, currency)}. They are good for 90 days. If that happens every month, the next plan costs less per minute.`,
  },
  { q: "What happens to minutes I don’t use?", a: "They stay with you for one more month." },
  { q: "How does yearly billing work?", a: `You pay for ${PAID_MONTHS} months and get 12.` },
  {
    q: "What does “Soon” mean?",
    a: "It comes with the plan, but we are still building it.",
  },
  {
    q: "When can I subscribe?",
    a: "When sign-ups open. Voctan Studio is in private beta now: ask for early access and we will write to you. For a paid plan, contact us at contact@voctan.com and we will set it up for you.",
  },
];
