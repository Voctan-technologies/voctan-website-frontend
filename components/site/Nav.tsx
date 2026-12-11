"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { scrollToHash } from "@/components/motion/SmoothScroll";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { accessHref, dubHref, isAppRoute, navLinks } from "@/lib/site";
import { Wordmark } from "./Logo";

/**
 * A link that knows about the smooth scroller: `#section` on this page glides
 * there, a link to the page you are already on glides back to its top, and
 * anything else is a normal page navigation.
 */
export function SiteLink({
  href,
  children,
  className,
  onPick,
  tabIndex,
  current,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onPick?: () => void;
  tabIndex?: number;
  /** This link is the page being shown. */
  current?: boolean;
}) {
  const pathname = usePathname();
  const [path, hash] = href.split("#");
  if ((path || pathname) === pathname) {
    return (
      <a
        href={hash ? `#${hash}` : path}
        tabIndex={tabIndex}
        className={className}
        aria-current={current ? "page" : undefined}
        onClick={(e) => {
          onPick?.();
          // every page starts with a #top section
          if (scrollToHash(hash || "top")) {
            e.preventDefault();
            if (hash) window.history.pushState(null, "", `#${hash}`);
            else window.history.replaceState(null, "", path);
          }
        }}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      tabIndex={tabIndex}
      className={className}
      onClick={onPick}
      aria-current={current ? "page" : undefined}
    >
      {children}
    </Link>
  );
}

/**
 * One bar for every page. Over the top of the page it is open and see-through;
 * once the page scrolls it tightens into a white pill.
 */
export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 40);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // a page change closes the menu
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const compact = scrolled || open;

  // product pages bring their own frame (components/dub/AppShell)
  if (isAppRoute(pathname)) return null;

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex h-14 items-center justify-between rounded-full transition-[max-width,background-color,box-shadow,padding] duration-500 ease-[var(--ease-out-soft)]",
          compact
            ? "max-w-[1000px] bg-white/90 pr-2 pl-5 shadow-[0_18px_40px_-20px_rgb(20_20_40/0.45)] ring-1 ring-ink/5 backdrop-blur-xl"
            : "max-w-[calc(var(--container-page)+4rem)] bg-transparent px-2 sm:px-5 lg:px-8",
        )}
      >
        <SiteLink href="/#top" className="text-ink">
          <Wordmark className={cn("transition-[height] duration-500", compact ? "h-4" : "h-[18px] sm:h-5")} />
        </SiteLink>

        <ul
          className={cn(
            "hidden items-center gap-0.5 rounded-full px-1.5 py-1 transition-[background-color,box-shadow] duration-500 lg:flex",
            compact ? "bg-transparent" : "glass-light shadow-soft",
          )}
        >
          {navLinks.map((link) => (
            <li key={link.href}>
              <SiteLink
                href={link.href}
                current={link.href === pathname}
                className={cn(
                  "block rounded-full px-4 py-2 text-ui transition-colors",
                  link.href === pathname ? "bg-ink/6 text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {link.label}
              </SiteLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {/* phones get these in the menu instead; the wrapper hides them, since cn() does not merge display classes */}
          <div className="hidden items-center gap-2 sm:flex">
            <ButtonLink href={dubHref} variant="ghost-dark" size="sm" className="bg-white/60">
              Try Voctan
            </ButtonLink>
            <ButtonLink href={accessHref} size="sm">
              Request Early Access
            </ButtonLink>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "grid size-10 place-items-center rounded-full text-ink lg:hidden",
              compact ? "bg-ink/5" : "bg-white/70",
            )}
          >
            {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </nav>

      {open ? (
        <div id="mobile-menu" className="card drop-in mx-auto mt-2 max-w-[1000px] p-3 lg:hidden">
          <ul>
            {navLinks.map((link) => (
              <li key={link.href}>
                <SiteLink
                  href={link.href}
                  current={link.href === pathname}
                  onPick={() => setOpen(false)}
                  className={cn(
                    "block rounded-2xl px-4 py-3 text-lg text-ink hover:bg-sunken",
                    link.href === pathname && "bg-sunken",
                  )}
                >
                  {link.label}
                </SiteLink>
              </li>
            ))}
          </ul>
          <ButtonLink href={dubHref} variant="ghost-dark" arrow className="mt-2 w-full justify-between pl-5">
            Try Voctan
          </ButtonLink>
          <ButtonLink href={accessHref} arrow className="mt-2 w-full justify-between pl-5">
            Request Early Access
          </ButtonLink>
        </div>
      ) : null}
    </header>
  );
}
