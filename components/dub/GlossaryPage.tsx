"use client";

import { CloudOff, LockKeyhole, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import {
  addGlossaryTerm,
  ApiError,
  deleteGlossaryTerm,
  GLOSSARY_LIMIT,
  listGlossary,
  type GlossaryItem,
} from "@/lib/api";
import { errorMessage } from "@/lib/api-error";
import { cn } from "@/lib/cn";
import { TextLink } from "./auth/shared";
import { useSession } from "./Session";
import { ErrorState, LoadingState } from "./States";

/**
 * The glossary: names of people, brands and channels that every dub keeps as they are. Your own words, up to 100, and
 * the ones Voctan keeps for everyone. Adding words comes with Creator; the list can be read on every plan.
 */
export function GlossaryPage() {
  const { me } = useSession();
  // missing while the API is older than plans: then everyone has it
  const hasGlossary = me.features?.hasGlossary !== false;
  const [items, setItems] = useState<GlossaryItem[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [term, setTerm] = useState("");
  const [note, setNote] = useState("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = () =>
    listGlossary().then(
      (list) => (setItems(list), setLoadError("")),
      (e) => setLoadError(e instanceof ApiError ? e.message : "The glossary could not be loaded."),
    );
  useEffect(() => {
    void load();
  }, []);

  const own = useMemo(() => (items ?? []).filter((i) => !i.global), [items]);
  const ours = useMemo(() => (items ?? []).filter((i) => i.global), [items]);
  const q = query.trim().toLowerCase();
  const shown = own.filter((i) => !q || i.term.toLowerCase().includes(q) || i.note?.toLowerCase().includes(q));
  const isFull = own.length >= GLOSSARY_LIMIT;

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const t = term.trim();
    if (!t) return;
    setBusy(true);
    setError("");
    try {
      const item = await addGlossaryTerm(t, note.trim() || undefined);
      setItems((list) => [...(list ?? []), item].sort((a, b) => a.term.localeCompare(b.term)));
      setTerm("");
      setNote("");
    } catch (err) {
      setError(err instanceof ApiError ? errorMessage(err) : "The word could not be added. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setDeleting(id);
    setError("");
    try {
      await deleteGlossaryTerm(id);
      setItems((list) => list?.filter((i) => i.id !== id) ?? list);
    } catch (err) {
      setError(err instanceof ApiError ? errorMessage(err) : "The word could not be deleted. Try again.");
    } finally {
      setDeleting(null);
    }
  };

  const field =
    "h-11 min-w-0 rounded-[14px] border border-line bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-100 focus:outline-none disabled:bg-page";

  return (
    <div className="max-w-[52rem]">
      <header className="mb-8">
        <Title as="h1" lines={["Glossary."]} reveal={false} className="drop-in text-h2 text-ink" />
        <p className="drop-in mt-3 max-w-[34rem] text-pretty text-muted [animation-delay:80ms]">
          Names of people, brands or your channel. Every dub keeps them as they are and never translates them.
        </p>
      </header>

      {loadError && !items ? (
        <ErrorState
          icon={CloudOff}
          title="The glossary could not be loaded"
          body={loadError}
          action={<Button onClick={() => void load()}>Try again</Button>}
          className="card rounded-[28px]"
        />
      ) : !items ? (
        <LoadingState label="Loading the glossary" />
      ) : (
        <div className="drop-in space-y-5 [animation-delay:120ms]">
          <section className="card rounded-[28px] p-5 sm:p-7">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="h-display text-h4 text-ink">Your words</h2>
              <span className="font-mono text-caption text-muted tabular-nums">
                {own.length} of {GLOSSARY_LIMIT}
              </span>
            </div>

            {hasGlossary ? (
              <form onSubmit={add} className="mt-5 flex flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="term">
                  Word
                </label>
                <input
                  id="term"
                  value={term}
                  maxLength={60}
                  disabled={isFull}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="A word, such as Voctan"
                  className={cn(field, "sm:w-56")}
                />
                <label className="sr-only" htmlFor="note">
                  Note, optional
                </label>
                <input
                  id="note"
                  value={note}
                  maxLength={200}
                  disabled={isFull}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="A note for yourself (optional)"
                  className={cn(field, "sm:flex-1")}
                />
                <Button
                  type="submit"
                  disabled={!term.trim() || busy || isFull}
                  aria-busy={busy}
                  lead={<Plus aria-hidden className="size-4" />}
                  className="h-11!"
                >
                  Add
                </Button>
              </form>
            ) : (
              <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] bg-space px-4 py-3.5 text-sm text-ink-soft">
                <LockKeyhole aria-hidden className="size-4 flex-none text-muted" />
                <span className="mr-auto">Your own words come with Creator.</span>
                <TextLink href="/pricing">See the plans</TextLink>
              </p>
            )}
            {isFull ? (
              <p className="mt-2 text-sm text-muted">The glossary is full. Delete a word to add another.</p>
            ) : null}
            {error ? (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                {error}
              </p>
            ) : null}

            {own.length > 8 ? (
              <label className="relative mt-5 flex items-center sm:w-64">
                <Search aria-hidden className="pointer-events-none absolute left-3.5 size-4 text-faint" />
                <span className="sr-only">Search your words</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="h-10 w-full rounded-full bg-white pr-4 pl-10 text-sm text-ink ring-1 ring-line outline-none placeholder:text-faint focus:ring-2 focus:ring-violet-300"
                />
              </label>
            ) : null}

            {own.length ? (
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {shown.map((i) => (
                  <li key={i.id} className="flex items-center gap-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium break-words text-ink">{i.term}</p>
                      {i.note ? <p className="mt-0.5 text-sm text-muted">{i.note}</p> : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(i.id)}
                      disabled={deleting === i.id}
                      aria-label={`Delete ${i.term}`}
                      title="Delete"
                      className="grid size-9 flex-none place-items-center rounded-full text-ink-soft transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </li>
                ))}
                {!shown.length ? <li className="py-4 text-sm text-muted">No word matches “{query.trim()}”.</li> : null}
              </ul>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-muted">
                No words yet. Words you add on a new dub are saved here too.
              </p>
            )}
          </section>

          {ours.length ? (
            <section className="card rounded-[28px] p-5 sm:p-7">
              <h2 className="h-display text-h4 text-ink">Kept for everyone</h2>
              <p className="mt-2 text-sm text-muted">Voctan keeps these in every dub. They can’t be removed.</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {ours.map((i) => (
                  <li
                    key={i.id}
                    title={i.note ?? undefined}
                    className="rounded-full bg-space px-3 py-1 text-sm text-ink-soft"
                  >
                    {i.term}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
