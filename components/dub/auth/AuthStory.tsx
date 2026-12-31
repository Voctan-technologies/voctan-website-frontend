"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark } from "@/components/site/Logo";
import { cn } from "@/lib/cn";
import { forgotPath, loginPath, signupPath } from "@/lib/site";

const STEPS = ["Create your account", "Upload a video", "Choose the languages"];

/** What the panel says on each sign-in page, and which step is the visitor's now. */
function storyOf(path: string) {
  if (path === loginPath || path === forgotPath || path.startsWith("/dub/reset"))
    return { title: "Welcome back.", lead: "Sign in and pick up where you left off.", step: 1 };
  if (path === signupPath || path.startsWith("/dub/verify"))
    return { title: "Get started with Voctan.", lead: "Three steps from one video to every language.", step: 0 };
  return { title: "Get started with Voctan.", lead: "Three steps from one video to every language.", step: 0 };
}

/**
 * The left half of the sign-in window from 1024 px up: our charcoal with its sparkle and a soft violet glow, the wordmark,
 * a line for the page, and the three steps from an account to a dubbed video, the visitor's own step in white (the
 * author, 30 December, after a sign-up page split in two). Phones show only the form.
 */
export function AuthStory() {
  const { title, lead, step } = storyOf(usePathname());
  return (
    <aside className="charcoal relative isolate hidden min-h-[38rem] flex-col justify-between overflow-hidden rounded-[2rem] p-8 lg:flex xl:p-10">
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(65%_55%_at_88%_78%,rgb(136_141_218/0.45),transparent_70%),radial-gradient(50%_40%_at_10%_0%,rgb(136_141_218/0.12),transparent_70%)]"
      />
      <Link href="/" aria-label="Voctan home" className="w-fit text-white">
        <Wordmark className="h-6 w-auto" />
      </Link>

      <div>
        <div>
          <h2 className="h-display max-w-[12ch] text-h3 text-white">{title}</h2>
          <p className="mt-3 max-w-[18rem] text-pretty text-white/70">{lead}</p>
        </div>
        <ol className="mt-8 grid grid-cols-3 gap-2">
          {STEPS.map((s, i) => (
            <li
              key={s}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "flex min-h-28 flex-col justify-between rounded-[1.2rem] p-4 transition-colors",
                i === step
                  ? "bg-white text-ink shadow-soft"
                  : "bg-white/[0.07] text-white/65 ring-1 ring-white/10 ring-inset",
              )}
            >
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-full text-xs font-semibold",
                  i === step ? "bg-ink text-white" : "bg-white/12 text-white",
                )}
              >
                {i + 1}
              </span>
              <span className="mt-5 text-caption leading-snug font-medium text-balance">{s}</span>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
