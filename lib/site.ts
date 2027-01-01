export const site = {
  name: "Voctan",
  description: "Voctan dubs recorded videos into nine Indian languages and English, in the speaker's own voice.",
  email: "contact@voctan.com",
  /** complaints and takedowns, as the policies say */
  supportEmail: "support@voctan.com",
  /** The one address the site lives at: voctan.com and voctan.in redirect here. Search engines are told only this one. */
  url: "https://www.voctan.com",
  domains: ["voctan.com", "voctan.in"],
};

/** Our own pages elsewhere. Their signs are in components/site/Socials.tsx. */
export const socials = [
  { id: "x", name: "X", handle: "@VoctanAI", href: "https://x.com/VoctanAI" },
  { id: "instagram", name: "Instagram", handle: "@voctan.ai", href: "https://www.instagram.com/voctan.ai" },
  {
    id: "linkedin",
    name: "LinkedIn",
    handle: "Voctan Technologies",
    href: "https://www.linkedin.com/company/voctan-technologies/",
  },
] as const;
export type SocialId = (typeof socials)[number]["id"];

export const accessHref = `mailto:${site.email}?subject=${encodeURIComponent("Voctan early access")}&body=${encodeURIComponent(
  "Hi Voctan team,\n\nI'd like early access.\n\nWhat I publish:\nWho watches it:\nLanguages I need:\n",
)}`;

/** The policy pages. Their PDFs, for download, are in public/legal. */
export const legal = {
  privacy: "/privacy",
  terms: "/terms",
  cookies: "/cookies",
};

/** The main nav. Solutions: how it works, the products and who they are for. About: the founders and what every dub has. */
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/** The footer also leads to the questions on the home page. */
export const footerLinks = [...navLinks, { label: "FAQ", href: "/#faq" }];

/** The dubbing workspace, linked from the nav as "Try Voctan". */
export const dubHref = "/dub";
/** The old address of My dubs: it now leads to /dub, `?id=` and all (next.config.ts). */
export const jobsHref = "/dub/jobs";
/** One dub, open in the editor. */
export const jobHref = (id: string) => `${dubHref}?id=${encodeURIComponent(id)}`;
/** Words that are never translated. */
export const glossaryHref = "/dub/glossary";
/** Accounts and credits; admins only. */
export const adminHref = "/dub/admin";
/** My plan, password and account. */
export const accountHref = "/dub/account";
/** Sign in to the workspace; `next` is where to go after (a path on this site). */
export const loginPath = "/dub/login";
export const loginHref = (next?: string) => (next ? `${loginPath}?next=${encodeURIComponent(next)}` : loginPath);
/** The same page after someone deleted their account: it says so. */
export const accountDeletedPath = `${loginPath}?notice=accountDeleted`;
export const signupPath = "/dub/signup";
export const forgotPath = "/dub/forgot";

/**
 * Where to go after signing in: only a path on this site, so a link can never send someone elsewhere. Browsers read
 * "\" as "/" and skip tabs and line breaks, so "/\evil.com" would leave the site: those are refused too.
 */
export const safeNext = (next: string | null) => (next && /^\/(?!\/)[^\\\p{Cc}]*$/u.test(next) ? next : dubHref);
/** The same for the Google login, which only comes back to a page of the workspace. */
export const safeDubNext = (next: string | null) => {
  const path = safeNext(next);
  return /^\/dub([/?]|$)/.test(path) ? path : dubHref;
};

/** Product pages with their own workspace frame: the marketing nav stays off them. */
export const appRoutes = [dubHref];
export const isAppRoute = (path: string) => appRoutes.some((r) => path === r || path.startsWith(`${r}/`));
