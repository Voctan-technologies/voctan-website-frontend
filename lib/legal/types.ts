/**
 * Policy text as data, so the pages can lay it out in the site's own style.
 *
 * Inline text understands a little markup: `**bold**`, `*italic*` and
 * `` `code` ``. Email addresses and https links become links by themselves.
 * The Privacy and Terms PDFs in public/legal are made from this text
 * (scripts/makeLegalPdfs.mjs); the cookie ones are not, so change both together.
 */
export type Inline = string;

export type LegalBlock =
  | { p: Inline }
  | { list: { term?: string; text: Inline }[] }
  | { table: { head: string[]; rows: Inline[][] } }
  | { note: Inline; title: string; action?: "cookie-preferences" };

export type LegalSection = { id: string; title: string; blocks: LegalBlock[] };

export type LegalDoc = {
  title: string;
  /** Shown under the title and in search results. */
  summary: string;
  updated: string;
  path: string;
  /** Downloadable copy. Leave out while no PDF matches the page. */
  pdf?: string;
  intro: LegalBlock[];
  sections: LegalSection[];
};
