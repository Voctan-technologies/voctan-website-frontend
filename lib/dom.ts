/*
  With cache components on, Next keeps the last few pages in the document
  after you leave them, hidden with `display: none` (React Activity), so going
  back is instant. Anything that searches the whole document must skip those,
  or it finds the previous page's sections, ring stops and #top.
*/

/** Is this element on the page being shown (not inside a page Next has hidden)? */
export const isShown = (el: Element) => (typeof el.checkVisibility === "function" ? el.checkVisibility() : true);

/** `document.getElementById`, for the page on screen. */
export function byId(id: string): HTMLElement | null {
  for (const el of document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`)) if (isShown(el)) return el;
  return null;
}

/** `document.querySelectorAll`, for the page on screen. */
export function onPage<T extends Element = HTMLElement>(selector: string): T[] {
  return Array.from(document.querySelectorAll<T>(selector)).filter(isShown);
}
