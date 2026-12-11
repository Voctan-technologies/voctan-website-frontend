import type { ReactNode } from "react";
import { CookiePreferencesButton } from "@/components/site/CookieConsent";
import { cn } from "@/lib/cn";
import type { Inline, LegalBlock } from "@/lib/legal/types";

const TOKEN = /\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|(https:\/\/[\w-]+(?:\.[\w-]+)+)|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

/** `**bold**`, `*italic*`, `` `code` ``, and bare links and emails, as React nodes. */
export function Text({ children }: { children: Inline }): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of children.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(children.slice(last, at));
    const [whole, bold, italic, code, url, email] = m;
    const key = `${at}-${whole.length}`;
    if (bold !== undefined) out.push(<strong key={key}>{<Text>{bold}</Text>}</strong>);
    else if (italic !== undefined) out.push(<em key={key}>{italic}</em>);
    else if (code !== undefined) out.push(<code key={key}>{code}</code>);
    else if (url !== undefined)
      out.push(
        <a key={key} href={url}>
          {url}
        </a>,
      );
    else if (email !== undefined)
      out.push(
        <a key={key} href={`mailto:${email}`}>
          {email}
        </a>,
      );
    last = at + whole.length;
  }
  if (last < children.length) out.push(children.slice(last));
  return <>{out}</>;
}

/** Inline styling for policy text: on the light page, and inside a dark notice. */
const proseLight =
  "text-ink-soft [&_a]:text-ink [&_a]:underline [&_a]:decoration-ink/25 [&_a]:underline-offset-[3px] [&_a:hover]:decoration-ink [&_code]:rounded-md [&_code]:bg-violet-100/70 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.82em] [&_code]:text-violet-900 [&_em]:text-muted [&_strong]:font-semibold [&_strong]:text-ink";

const proseDark =
  "text-white/80 [&_a]:text-white [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-[3px] [&_code]:rounded-md [&_code]:bg-white/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.82em] [&_code]:text-violet-100 [&_strong]:font-semibold [&_strong]:text-white";

function Table({ head, rows }: { head: string[]; rows: Inline[][] }) {
  // five or more columns need the full reading width beside the contents list, so they stay cards until xl
  const wide = head.length > 4;
  const padX = wide ? "px-4" : "px-5";
  return (
    <>
      {/* wide screens: a real table */}
      <div
        className={cn(
          "hidden overflow-x-auto rounded-[20px] border border-ink/8 bg-white shadow-soft",
          wide ? "xl:block" : "md:block",
          proseLight,
        )}
      >
        <table className="w-full border-collapse text-left text-sm leading-relaxed">
          <thead>
            <tr className="charcoal">
              {head.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className={cn(padX, "py-3.5 align-bottom text-caption font-medium text-white/85")}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-t border-ink/8 align-top">
                {row.map((cell, c) =>
                  c === 0 ? (
                    <th key={c} scope="row" className={cn(padX, "w-[26%] py-4 font-semibold text-ink")}>
                      <Text>{cell}</Text>
                    </th>
                  ) : (
                    <td key={c} className={cn(padX, "py-4")}>
                      <Text>{cell}</Text>
                    </td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* phones (and wide tables below xl): one card per row */}
      <ul className={cn("space-y-3", wide ? "xl:hidden" : "md:hidden", proseLight)}>
        {rows.map((row, r) => (
          <li key={r} className="rounded-[20px] border border-ink/8 bg-white p-5 shadow-soft">
            <p className="font-semibold text-ink">
              <Text>{row[0]}</Text>
            </p>
            <dl className="mt-3 space-y-3 text-ui leading-relaxed">
              {row.slice(1).map((cell, c) => (
                <div key={c}>
                  <dt className="eyebrow text-faint">{head[c + 1]}</dt>
                  <dd className="mt-1">
                    <Text>{cell}</Text>
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One block of policy text: a paragraph, a list of terms, a table, or a highlighted notice. */
export function Block({ block }: { block: LegalBlock }) {
  if ("p" in block) {
    return (
      <p className={cn("leading-[1.75] text-pretty", proseLight)}>
        <Text>{block.p}</Text>
      </p>
    );
  }
  if ("list" in block) {
    return (
      <ul className={cn("space-y-3.5", proseLight)}>
        {block.list.map((item, i) => (
          <li key={i} className="relative pl-6 leading-[1.75] text-pretty">
            <span aria-hidden className="absolute top-[0.72em] left-0.5 size-1.5 rounded-full bg-violet-500" />
            {item.term ? <strong>{item.term}: </strong> : null}
            <Text>{item.text}</Text>
          </li>
        ))}
      </ul>
    );
  }
  if ("table" in block) return <Table {...block.table} />;
  return (
    <aside className={cn("charcoal relative overflow-hidden rounded-[24px] p-6 sm:p-8", proseDark)}>
      <p className="eyebrow text-white/60">{block.title}</p>
      <p className="mt-4 leading-[1.75] text-pretty">
        <Text>{block.note}</Text>
      </p>
      {block.action === "cookie-preferences" ? (
        <CookiePreferencesButton className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-ui font-medium text-ink transition-colors hover:bg-violet-50" />
      ) : null}
    </aside>
  );
}
