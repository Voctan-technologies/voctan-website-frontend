export const site = {
  name: "Voctan",
  description: "Voctan dubs videos, classes and live streams into ten Indian languages, in the speaker's own voice.",
  email: "contact@voctan.com",
  /** The one address the site lives at: voctan.com and voctan.in redirect here. Search engines are told only this one. */
  url: "https://www.voctan.com",
  domains: ["voctan.com", "voctan.in"],
};

export const accessHref = `mailto:${site.email}?subject=${encodeURIComponent("Voctan early access")}&body=${encodeURIComponent(
  "Hi Voctan team,\n\nI'd like early access.\n\nWhat I publish:\nWho watches it:\nLanguages I need:\n",
)}`;

/** The policy pages. The signed PDFs stay in public/legal for download. */
export const legal = {
  privacy: "/privacy",
  terms: "/terms",
  cookies: "/cookies",
};

/** The main nav. "About" is the second page (how it works, products and industries). */
export const navLinks = [
  { label: "Home", href: "/" },
  { label: "About", href: "/industries" },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/#faq" },
];

/** The dubbing workspace, linked from the nav as "Try Voctan". */
export const dubHref = "/dub";
/** The dubs made so far; `?id=` opens one. */
export const jobsHref = "/dub/jobs";
export const jobHref = (id: string) => `${jobsHref}?id=${encodeURIComponent(id)}`;
/** Accounts and credits; admins only. */
export const adminHref = "/dub/admin";
/** Sign in to the workspace; `next` is where to go after (a path on this site). */
export const loginPath = "/dub/login";
export const loginHref = (next?: string) => (next ? `${loginPath}?next=${encodeURIComponent(next)}` : loginPath);

/** Product pages with their own workspace frame: the marketing nav stays off them. */
export const appRoutes = [dubHref];
export const isAppRoute = (path: string) => appRoutes.some((r) => path === r || path.startsWith(`${r}/`));
