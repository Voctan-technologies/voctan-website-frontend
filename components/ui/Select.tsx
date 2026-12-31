"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Option<T extends string> = {
  value: T;
  label: string;
  /** quieter, at the end of the row */
  hint?: string;
  /** a small picture before the name, such as a flag */
  icon?: ReactNode;
};

/** Letters typed one after another belong together for this long. */
const TYPING_MS = 700;
const PAGE = 6;

/** Without accents and in small letters, so "turkiye" finds "Türkiye". */
const plain = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();

/**
 * Our dropdown, in place of the browser's own list. It works like one: arrows, Home, End, Enter, Escape, and typing the
 * first letters. `search` adds a search field on top, for long lists. `children` replaces the chosen option's name on
 * the button. `className` is the look of the button.
 */
export function Select<T extends string>({
  label,
  value,
  onChange,
  options,
  search,
  children,
  className,
  listClassName,
}: {
  /** what is chosen here, for screen readers */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Option<T>[];
  /** the hint in the search field */
  search?: string;
  children?: ReactNode;
  className?: string;
  listClassName?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const [isOpen, setOpen] = useState(false);
  const [isAbove, setAbove] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const chosen = options.find((o) => o.value === value);
  const wanted = plain(query.trim());
  const shown = wanted ? options.filter((o) => plain(`${o.label} ${o.hint ?? ""}`).includes(wanted)) : options;

  const open = (at = options.findIndex((o) => o.value === value)) => {
    const box = button.current?.getBoundingClientRect();
    if (box) setAbove(window.innerHeight - box.bottom < 340 && box.top > window.innerHeight - box.bottom);
    setQuery("");
    setActive(Math.max(0, at));
    setOpen(true);
  };
  const close = (isBack = true) => {
    setOpen(false);
    if (isBack) button.current?.focus({ preventScroll: true });
  };
  const choose = (option: Option<T> | undefined) => {
    if (!option) return;
    if (option.value !== value) onChange(option.value);
    close();
  };

  // a mouse goes straight to the search field; on a touch screen that would throw the keyboard over the list
  useEffect(() => {
    if (isOpen && !window.matchMedia("(pointer: coarse)").matches) field.current?.focus({ preventScroll: true });
  }, [isOpen]);

  // keep the active row in sight, by scrolling the list only and never the page
  useEffect(() => {
    const box = list.current;
    const row = box?.querySelector<HTMLElement>("[data-active]");
    if (!isOpen || !box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop - 6;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight + 6;
  }, [isOpen, active, query]);

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [isOpen]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const inField = e.target === field.current;
    const isLetter = e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (isLetter && !inField) {
      const now = Date.now();
      const text = (now - typed.current.at < TYPING_MS ? typed.current.text : "") + plain(e.key);
      typed.current = { text, at: now };
      const found = (isOpen ? shown : options).findIndex((o) => plain(o.label).startsWith(text));
      if (!isOpen) open(found < 0 ? undefined : found);
      else if (found >= 0) setActive(found);
      return;
    }
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        open();
      }
      return;
    }
    const last = shown.length - 1;
    const go: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      PageDown: Math.min(last, active + PAGE),
      PageUp: Math.max(0, active - PAGE),
      // in the search field these two move the text cursor
      ...(inField ? {} : { Home: 0, End: last }),
    };
    if (e.key in go) {
      e.preventDefault();
      setActive(Math.max(0, go[e.key]));
    } else if (e.key === "Enter" || (e.key === " " && !inField)) {
      e.preventDefault();
      choose(shown[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") setOpen(false);
  };

  const activeId = isOpen && shown[active] ? `${id}-${shown[active].value}` : undefined;

  return (
    <div
      ref={root}
      className="relative h-full"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-list`}
        aria-activedescendant={activeId}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={onKeyDown}
        className={cn("flex cursor-pointer items-center justify-between gap-2 text-left", className)}
      >
        <span className="min-w-0 truncate">{children ?? chosen?.label}</span>
        <ChevronDown
          aria-hidden
          className={cn("size-4 flex-none text-faint transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>

      {isOpen ? (
        <div
          // inside a <label>, a click in here would press the button again
          onClick={(e) => e.preventDefault()}
          className={cn(
            "select-list absolute left-0 z-40 min-w-full overflow-hidden rounded-[20px] border border-ink/8 bg-white text-ui font-normal text-ink",
            isAbove ? "is-above bottom-full mb-2" : "top-full mt-2",
            listClassName,
          )}
        >
          {search ? (
            <div className="flex items-center gap-2.5 border-b border-ink/8 px-4">
              <Search aria-hidden className="size-4 flex-none text-faint" />
              <input
                ref={field}
                type="text"
                role="combobox"
                aria-label={search}
                aria-autocomplete="list"
                aria-expanded={isOpen}
                aria-controls={`${id}-list`}
                aria-activedescendant={activeId}
                autoComplete="off"
                spellCheck={false}
                placeholder={search}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                className="h-12 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint"
              />
            </div>
          ) : null}
          <div
            ref={list}
            id={`${id}-list`}
            role="listbox"
            aria-label={label}
            data-lenis-prevent
            className="relative max-h-[17rem] overflow-y-auto overscroll-contain p-1.5"
          >
            {shown.map((o, i) => (
              <div
                key={o.value}
                id={`${id}-${o.value}`}
                role="option"
                aria-selected={o.value === value}
                data-active={i === active ? "" : undefined}
                onPointerMove={() => i !== active && setActive(i)}
                // keeps the focus where it is
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5",
                  i === active && "bg-violet-50",
                  o.value === value && "font-medium",
                )}
              >
                {o.icon}
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.hint ? <span className="flex-none font-normal text-muted tabular-nums">{o.hint}</span> : null}
                <Check
                  aria-hidden
                  strokeWidth={2.4}
                  className={cn("size-4 flex-none text-violet-600", o.value !== value && "invisible")}
                />
              </div>
            ))}
            {shown.length ? null : <p className="px-3 py-2.5 text-muted">Nothing found.</p>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
