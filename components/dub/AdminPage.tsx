"use client";

import { ShieldCheck, UserPlus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { adminListUsers, adminQueue, type AdminUser, type QueueCounts } from "@/lib/api";
import { cn } from "@/lib/cn";
import { Accounts } from "./admin/Accounts";
import { Dubs } from "./admin/Dubs";
import { errorText, isDenied, minutes, num, solid } from "./admin/shared";
import { useSession } from "./Session";

/*
  The admin side of the workspace (voctan_backend docs/api/admin.md): a few
  numbers across the top with the live queue, then two tabs. Accounts makes
  testers and manages credits and sign-ins; Dubs follows every dub for
  support. The API checks the admin role on every call and answers 404 to
  anyone else; this page shows them "Admins only".
*/

const QUEUE_EVERY_MS = 12_000;

export function AdminPage() {
  const { me } = useSession();
  const [denied, setDenied] = useState(false);
  const deny = useCallback(() => setDenied(true), []);
  if (me.user.role !== "admin" || denied) return <AdminsOnly />;
  return <Admin selfId={me.user.id} onDenied={deny} />;
}

function AdminsOnly() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-white text-ink-soft ring-1 ring-ink/10">
        <ShieldCheck aria-hidden className="size-5" />
      </span>
      <h1 className="mt-5 text-title font-semibold text-ink">Admins only</h1>
      <p className="mt-2 text-base text-muted">This page manages accounts. Ask an admin if you need more credits.</p>
    </div>
  );
}

type Tab = "accounts" | "dubs";

function Admin({ selfId, onDenied }: { selfId: string; onDenied: () => void }) {
  const router = useRouter();
  const path = usePathname();
  const tab: Tab = useSearchParams().get("tab") === "dubs" ? "dubs" : "accounts";
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);

  const reload = useCallback(
    () =>
      adminListUsers().then(
        (items) => {
          setUsers(items);
          setError("");
        },
        (e) => (isDenied(e) ? onDenied() : setError(errorText(e, "The accounts could not be loaded."))),
      ),
    [onDenied],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const go = (t: Tab) => router.replace(t === "dubs" ? `${path}?tab=dubs` : path, { scroll: false });

  return (
    <div>
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="h-display text-h3 text-ink">Admin</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
            Accounts, credits and every dub on Voctan. There is no sign-up page: every account starts here.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setAdding(true);
            if (tab !== "accounts") go("accounts");
          }}
          className={cn(solid, "h-11 self-start px-5 text-ui sm:self-auto")}
        >
          <UserPlus aria-hidden className="size-4" />
          Add a tester
        </button>
      </header>

      <Overview users={users} />

      <div
        role="tablist"
        aria-label="Admin"
        className="mt-8 mb-5 inline-flex rounded-full bg-white p-1 ring-1 ring-ink/[0.08]"
      >
        <TabButton on={tab === "accounts"} onClick={() => go("accounts")}>
          Accounts
          {users ? (
            <span
              className={cn("font-mono text-[12px] tabular-nums", tab === "accounts" ? "text-white/60" : "text-faint")}
            >
              {users.length}
            </span>
          ) : null}
        </TabButton>
        <TabButton on={tab === "dubs"} onClick={() => go("dubs")}>
          Dubs
        </TabButton>
      </div>

      {tab === "accounts" ? (
        <Accounts
          users={users}
          error={error}
          selfId={selfId}
          reload={reload}
          adding={adding}
          onCloseAdd={() => setAdding(false)}
        />
      ) : (
        <Dubs onDenied={onDenied} />
      )}
    </div>
  );
}

function TabButton({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-2 rounded-full px-4 text-ui font-medium transition-colors",
        on ? "bg-charcoal text-white" : "text-muted hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

// ---------- the numbers across the top ----------

function Stat({ label, value, sub, extra }: { label: ReactNode; value: ReactNode; sub: ReactNode; extra?: string }) {
  return (
    <div className={cn("min-w-0 rounded-[20px] bg-white p-4 ring-1 sm:p-5 ring-ink/[0.06]", extra)}>
      <p className="flex items-center gap-2 text-sm text-muted">{label}</p>
      <p className="mt-2 truncate text-h4 sm:mt-3 font-semibold tracking-[-0.02em] text-ink tabular-nums">{value}</p>
      <p className="mt-1 text-caption text-pretty text-faint">{sub}</p>
    </div>
  );
}

function Overview({ users }: { users: AdminUser[] | null }) {
  const sum = (f: (u: AdminUser) => number) => users?.reduce((n, u) => n + f(u), 0) ?? 0;
  const credits = sum((u) => u.balance);
  const seconds = sum((u) => u.secondsDubbed);
  const admins = users?.filter((u) => u.role === "admin").length ?? 0;
  const disabled = users?.filter((u) => u.disabled).length ?? 0;
  const wait = "…";

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat
        label="Accounts"
        value={users ? num(users.length) : wait}
        sub={
          users
            ? `${num(users.length - admins)} ${users.length - admins === 1 ? "tester" : "testers"}, ${admins} ${admins === 1 ? "admin" : "admins"}${disabled ? `, ${disabled} disabled` : ""}`
            : " "
        }
      />
      <Stat
        label="Credits unspent"
        value={users ? num(credits) : wait}
        sub={users ? `about ${minutes(credits)} of video` : " "}
      />
      <Stat
        label="Dubbed so far"
        value={users ? minutes(seconds) : wait}
        sub={users ? `${num(sum((u) => u.jobs))} dubs, each language counted` : " "}
      />
      <QueueStat />
    </div>
  );
}

/** The worker queue right now, looked at again every few seconds while the page is open. */
function QueueStat() {
  const [q, setQ] = useState<QueueCounts | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    const look = () => {
      if (document.hidden) return;
      adminQueue().then(
        (c) => {
          if (!alive) return;
          setQ(c);
          setFailed(false);
        },
        () => alive && setFailed(true),
      );
    };
    look();
    const t = window.setInterval(look, QUEUE_EVERY_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const busy = (q?.active ?? 0) > 0;
  const extra = q
    ? [
        `${num(q.waiting)} waiting`,
        q.delayed ? `${num(q.delayed)} delayed` : "",
        `${num(q.completed)} done this week`,
        q.failed ? `${num(q.failed)} failed this month` : "",
      ]
        .filter(Boolean)
        .join(", ")
    : failed
      ? "The queue is not answering"
      : " ";

  return (
    <Stat
      label={
        <>
          <span
            aria-hidden
            className={cn(
              "size-2 rounded-full",
              failed ? "bg-rose-500" : busy ? "animate-pulse bg-violet-500" : "bg-ink/20",
            )}
          />
          Queue
        </>
      }
      value={
        q ? (
          <>
            {num(q.active)}
            <span className="ml-2 text-ui font-medium tracking-normal text-muted">dubbing now</span>
          </>
        ) : (
          "…"
        )
      }
      sub={<span className={q?.failed ? "text-rose-700" : undefined}>{extra}</span>}
    />
  );
}
