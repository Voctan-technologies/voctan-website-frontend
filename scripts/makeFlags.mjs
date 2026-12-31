/**
 * Makes public/flags.svg: one file with the flag of every country in the contact form's phone list, each as a
 * <symbol> named by its code ("IN"), drawn with <svg><use href="/flags.svg#IN" /></svg>. One file the browser
 * keeps, in place of a request for each flag.
 *
 *   node scripts/makeFlags.mjs
 *
 * Run it again when a country is added to lib/dialCodes.ts. The flags come from the country-flag-icons package
 * (a dev dependency, MIT), in 3:2.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COUNTRIES } from "../lib/dialCodes.ts";

const root = join(import.meta.dirname, "..");
const from = join(root, "node_modules/country-flag-icons/3x2");

const symbols = COUNTRIES.map(({ iso }) => {
  const svg = readFileSync(join(from, `${iso}.svg`), "utf8").trim();
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1];
  const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  // ids inside one flag would clash with another's in a single file
  if (!viewBox || / id="/.test(inner)) throw new Error(`${iso}.svg needs a look: no viewBox, or ids inside`);
  return `<symbol id="${iso}" viewBox="${viewBox}">${inner}</symbol>`;
});

writeFileSync(
  join(root, "public/flags.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg">
<!-- Made by scripts/makeFlags.mjs. Flags from country-flag-icons, MIT licence, Copyright (c) 2020 @catamphetamine,
https://gitlab.com/catamphetamine/country-flag-icons -->
${symbols.join("\n")}
</svg>
`,
);
console.log(`public/flags.svg: ${symbols.length} flags`);
