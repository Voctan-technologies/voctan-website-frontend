/**
 * Makes the Privacy Policy and Terms of Use PDFs people can download from the text of the pages, so the two always match.
 *
 *   node scripts/makeLegalPdfs.mjs
 *
 * Needs Google Chrome (CHROME=/path/to/chrome if it has another name) and Node 24, which reads the .ts files as they are.
 * The cookie PDFs are not made here.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { PRIVACY_POLICY } from "../lib/legal/privacy.ts";
import { TERMS_OF_USE } from "../lib/legal/terms.ts";

const root = join(import.meta.dirname, "..");
const chrome = process.env.CHROME ?? "google-chrome";
const wordmark = readFileSync(join(root, "public/brand/voctan-wordmark.png")).toString("base64");

const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
/** The same small markup the pages read: **bold** and *italic*. */
const inline = (s) =>
  escape(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");

function block(b) {
  if ("p" in b) return `<p>${inline(b.p)}</p>`;
  if ("note" in b) return `<aside><strong>${escape(b.title)}:</strong> ${inline(b.note)}</aside>`;
  if ("list" in b) {
    const items = b.list.map(
      (i) => `<li>${i.term ? `<strong>${escape(i.term)}:</strong> ` : ""}${inline(i.text)}</li>`,
    );
    return `<ul>${items.join("")}</ul>`;
  }
  const head = b.table.head.map((h) => `<th>${escape(h)}</th>`).join("");
  const rows = b.table.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

const css = (doc, isSerif) => `
  @page {
    size: A4;
    margin: 18mm 17.5mm 20mm;
    @bottom-left { content: "Voctan (voctan.com / voctan.in), ${doc.title}"; font: 7.5pt Arial, sans-serif; color: #55596a; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 7.5pt Arial, sans-serif; color: #55596a; }
  }
  * { box-sizing: border-box; print-color-adjust: exact; }
  body { margin: 0; color: #15151c; font: 9.6pt/1.55 ${isSerif ? "Georgia, serif" : "Arial, sans-serif"}; }
  header { margin-bottom: 16pt; font-family: Arial, sans-serif; }
  header p { margin: 0; font-size: 8pt; }
  header.plain { padding-bottom: 10pt; border-bottom: 1.5pt solid #15151c; }
  header.dark { padding: 14pt; background: #000; color: #fff; }
  header.dark .top { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8pt; border-bottom: 0.5pt solid #444; }
  header.dark img { height: 13pt; }
  .site { font-weight: 700; letter-spacing: 0.14em; color: #6b6f80; }
  header.dark .site { color: #aaa; }
  h1 { margin: 9pt 0 7pt; font: 700 19pt/1.15 Arial, sans-serif; }
  h2 { margin: 17pt 0 8pt; padding-bottom: 5pt; border-bottom: 0.5pt solid #c9ccd8; font: 700 11.5pt/1.3 Arial, sans-serif; break-after: avoid; }
  p { margin: 0 0 9pt; orphans: 3; widows: 3; }
  ul { margin: 0 0 9pt; padding-left: 14pt; }
  li { margin-bottom: 5pt; orphans: 3; widows: 3; }
  aside { margin: 0 0 12pt; padding: 9pt 11pt; border-left: 2.5pt solid #15151c; background: #f6f7fa; font-size: 8.8pt; break-inside: avoid; }
  table { width: 100%; margin-bottom: 9pt; border-collapse: collapse; font: 8pt/1.5 Arial, sans-serif; }
  th { padding: 6pt 8pt; background: #15151c; color: #fff; text-align: left; }
  td { padding: 7pt 8pt; border: 0.5pt solid #d6d8e2; vertical-align: top; }
  tr { break-inside: avoid; }
  td:first-child { width: 28%; font-weight: 700; }
  td:last-child { width: 28%; }`;

function page(doc, isDark) {
  const facts = `<strong>Last Updated:</strong> ${doc.updated} &nbsp;|&nbsp; <strong>Governing Jurisdiction:</strong> India &nbsp;|&nbsp; <strong>Contact:</strong> support@voctan.com`;
  const header = isDark
    ? `<header class="dark"><div class="top"><img alt="Voctan" src="data:image/png;base64,${wordmark}"><p class="site">VOCTAN.COM • VOCTAN.IN</p></div><h1>${doc.title}</h1><p>${facts}</p></header>`
    : `<header class="plain"><p class="site">VOCTAN • VOCTAN.COM &amp; VOCTAN.IN</p><h1>${doc.title}</h1><p>${facts}</p></header>`;
  const sections = doc.sections.map((s, i) => `<h2>${i + 1}. ${escape(s.title)}</h2>${s.blocks.map(block).join("")}`);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${doc.title}, Voctan (voctan.com)</title><style>${css(doc, !isDark)}</style>${header}${doc.intro.map(block).join("")}${sections.join("")}</html>`;
}

const tmp = mkdtempSync(join(tmpdir(), "voctan-legal-"));
try {
  for (const [doc, isDark] of [
    [PRIVACY_POLICY, false],
    [TERMS_OF_USE, true],
  ]) {
    const html = join(tmp, "page.html");
    const pdf = join(root, "public", doc.pdf);
    writeFileSync(html, page(doc, isDark));
    execFileSync(
      chrome,
      [
        "--headless",
        `--user-data-dir=${join(tmp, "chrome")}`,
        "--no-pdf-header-footer",
        `--print-to-pdf=${pdf}`,
        pathToFileURL(html).href,
      ],
      { stdio: "ignore" },
    );
    console.log(`public${doc.pdf} is ready, last updated ${doc.updated}`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
