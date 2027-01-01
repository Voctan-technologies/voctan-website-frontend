---
title: The site redone, the dub app for the new API, the logo in motion
author: Aditya
finished: 2026-12-31
status: done
---

# The site redone, the dub app for the new API, the logo in motion

Work from 26 to 31 December, pushed in one commit. How the site looks now, and what was turned down, is in
`docs/architecture/overview.md`. The full working notes are in `docs/now/current-work.md` as it was in commit `7a7cbb3`.

## Outcome

- **What changed:**
  - **Pages:** Home, Solutions (was Usage; `/usage` and `/industries` lead to it), Pricing and About, each redone section
    by section with the author. A Contact page with the form, social links and flags on the phone's country code. A 404
    where the O falls out of VOCTAN.
  - **Look:** one smooth light card style, textured charcoal, our own letters (Voctan Display), the cut main button with a
    deep violet end, our own dropdown (`components/ui/Select.tsx`) and scrollbars, the footer's wordmark made of the
    language names, a round scroll button, tighter phones (16 px margin, smaller titles, a three-column footer).
  - **Dub app:** sign-up, email check, lost password, Google sign-in and My account (they show when the API says so);
    split sign-in pages; My dubs as a video library with tabs and search; a dub's progress in six timed steps; plans and
    permissions on `/dub/admin`; plain white cards.
  - **The new API (v1):** "How many people speak?" on the new-dub form, "Try again" on a failed dub, subtitles only on old
    dubs that have a file, "kept for up to 30 days, depending on your plan", 720p with watermark on Free.
  - **The logo moves** (from `Projects/voctan-experiment`): VOCTAN traces itself when the app opens, ink flows through the
    mark while a page loads, three talking bars on a running step, the O turns on busy buttons, the O searches a list
    when nothing matches.
  - **Legal:** new Privacy and Terms texts and PDFs (Google and Modal as speech providers, Brevo, the sign-in log, the
    hash kept so free credits are given once). No GST anywhere.
- **Commit:** `7a7cbb3`
- **Live:** yes, since 31 December 2026, after the new API went live
- **Left over:** in `docs/now/current-work.md`, "Left over from the 31 December push". The largest: the photos and demo
  clips need clearing, the sign-up texts wait for sign-up to open, and nothing was checked in Firefox, Safari or on a
  real phone.

## Decisions on the way

- **No team size** anywhere in public text, **no comparison** with other platforms, **no GST** until the company has a
  GST number.
- **"Soon" marks** what a plan promises but is not built (`isSoon` in `lib/pricing.ts`): remove it when one ships.
- **Only cleared clips go live.** Uncleared videos stay in `public/dev-preview/` (not in git) and show under `npm run dev`
  and on the private test link (`NEXT_PUBLIC_UNCLEARED_CLIPS=on`, never on Vercel).
- **My dubs stays two pages:** the list and one dub. A side-by-side view was turned down.
- **contact@voctan.com** on the site, **support@voctan.com** for complaints. Paid plans go through contact until payments
  exist.
- The sign-up texts were held back at the push, because the live API says `canSignUp: false` (the backend's
  `SIGNUP_ENABLED`).
