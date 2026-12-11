import type { CSSProperties, ReactNode } from "react";

/**
 * The page inside the workspace (new dub, my dubs): the page grey, and in the
 * top corner the home statement's light levels (globals.css, .corner-terraces),
 * held still and very faint so the work stays the focus. The content column is
 * the site's (gutter, max-w-page).
 */
export function WorkPage({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden className="corner-terraces pointer-events-none absolute top-0 right-0">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="terrace" style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <main id="top" className="relative z-10 gutter pt-12 pb-24 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-page">{children}</div>
      </main>
    </div>
  );
}
