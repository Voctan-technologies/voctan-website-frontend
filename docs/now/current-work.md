---
title: Current work
author: Aditya
owner: Aditya
status: active
updated: 2027-01-01
purpose: Everything in progress in this repo, one section per piece of work.
---

# Current work

- [Where things stand](#where-things-stand)
- [Dashboard](#dashboard)
- [Left over from the 31 December push](#left-over-from-the-31-december-push)
- [When sign-up opens](#when-sign-up-opens)
- [Small repo tasks](#small-repo-tasks)
- [Older versions](#older-versions)

## Where things stand

31 December 2026. "The author" on this page is Aditya.

- **Live:** everything up to commit `7a7cbb3` (31 December), on the new API. What it brought is in
  `docs/logs/2026-12-31-site-and-dub-app.md`; the full notes from that work are in this file as it was in that commit.
- **Not in git:** `docs/brand/Voctan Brand Kit.pdf` (kept local on purpose), `public/dev-preview/` (uncleared clips),
  `app/lab/` and `docs/agreement-templates/`.
- When the author says "push", follow "Before a push" in `docs/standards/standards.md` first.

## Dashboard

Status: built 1 January 2027; pushed to `main` the same day, when the author said "push the dashboard if it's ready".
Still open: the points marked [ ] below. Owner: Aditya

The author's ask: start a new dub on top of My dubs, "minimal text and useful buttons only", and open the big editing
screen (the two video-editor references) when a dub is clicked. Picked by the author: a drop bar that opens, New dub
merged into My dubs, the editor without a list of dubs and with a Back button. How it is built: "My dubs and the editor"
in `docs/architecture/overview.md`.

- `/dub` is My dubs now; `/dub/jobs` and `/dub/jobs?id=` lead there (`next.config.ts`), for links in emails. The
  sidebar has My dubs and no separate New dub item; its white New dub button leads to the same page.
- The editor is the dub view of the set-aside studio (31 December) without the library column, so it fits on one screen
  from 1280 px with the sidebar open. Changed lines and added languages work for 24 hours after a dub, timed from
  `finishedAt`. **For the backend:** an `editableUntil` on the job would be better than our own 24 hours.
- Sample data under `npm run dev`: every finished dub has sample lines, and changing, voicing and adding a language work
  there. Uploading does not (preview mode says so).
- Checked in Chrome: My dubs at 1440 and 390 px (bar closed, a video picked, More open, Start); the editor at 1440,
  1280, 1024 and 390 px; a line changed, saved and voiced; a language added; the mouse wheel in the panels. No errors, no
  sideways scroll. Types, lint and the build pass. Not checked: a real upload or dub (costs money), Firefox and Safari,
  a real phone.
- Glossary: the author asked why the sidebar still said Soon when we have a glossary ("fix it", 1 January). The page
  from the studio is back at `/dub/glossary` (list, add with a note, delete; Creator to add; the words we keep for
  everyone apart), with its API calls and sample data, and the sidebar links to it. Fixed on the way: on phones the
  note box was squashed. Checked in Chrome at 1440 and 390 px with sample data: added a word, deleted one, the Free
  plan sees "come with Creator". Not checked against the real API.
- After the first look (the author, 1 January): the video is as tall as the choices beside it, languages are tick
  boxes, the voice is two cards, speakers and words to keep are always shown (no More button), and the choices sit in
  a column with small titles.
- Second look (same night): the Speakers list opened under the counts cards (fixed: the bar sits above them); the
  contrast was low. The bar was tried dark (charcoal, stronger text) and light (white card, ink text, the video still
  black); the light one is in the file now. [ ] The author's pick: light or dark.
- Third look, the editor (same night): it was hard to understand and changing a line was hard. Remade: the lines take
  the whole right side, each one a box to type in (no pencil, no separate edit mode), labelled Original and the
  language; Enter saves; the foot of the lines says the next step and holds the one button for it. One row under the
  video picks the language for the video and the lines (the player's own pills and the side list are gone). Details
  went into the bar's second line; Delete is an icon in the bar. The credits a dub took, its number of speakers and the
  time it was made are no longer shown in the editor (My dubs shows the time only). Checked in Chrome at 1440, 1280, 1024 and 390 px with
  the sample dubs (ready, partly ready, failed, deleted): a line typed, saved with Enter, voiced; Add a language opened;
  the wheel scrolls the lines. Not checked: a dub that is running (no sample for it), a real dub, Firefox, Safari.
- Fourth look, the editor (1 January 2027, afternoon): "not looking good … really hard for the user to navigate". The
  problems named to the author: a tall video left most of the screen empty grey, the languages sat far from the lines
  they change, and each line took three rows. Of three layouts the author picked **video on top, lines below**: one
  column that scrolls; the video in its own shape, in the middle, with the timeline under it; the language row, which
  stays at the top of the screen while the lines scroll; the lines one row each (time, what was said, the dub's box),
  stacked on phones; the foot with the next step stays at the bottom of the screen. The back button says "My dubs"; the
  credits left the bar (the sidebar has them). Also in it: the video sits on the page, not in a dark band. Known cost of
  this layout: on a long dub the video scrolls out of view while the lines are read. Checked in Chrome at 1920, 1440,
  1024 and 390 px with the sample dubs (ready, partly ready, failed, deleted): the row stays on top while scrolling, a
  line typed and saved with Enter, "Voice 1 line" shows, Add a language opens downward, nothing sticks out sideways, no
  errors. Not checked: a running dub, a landscape video (all samples are tall), a real dub, Firefox, Safari.
- Fifth look, the editor (same afternoon): "arrangement is horrible … utilise it in much better way", and the black
  timeline strip was not good. Rearranged like the subtitle and dubbing editors people know, one screen again: on the
  left the languages over the lines (one row each, a narrow panel stacks them); on the right the video, its column as
  wide as the video is at the full height (a tall video takes a slim column, a wide one at most 46%); under both a light
  timeline on a white card, each block with the line's words where they fit. Only the lines scroll. Stacks (video,
  timeline, lines, the page scrolls) below 48rem beside the sidebar, so 1024 px screens with the sidebar open still get
  the side by side. Also fixed: the text boxes now fit their words again when the column changes width. The rejected
  "video on top" version was not saved as a backup (the one before it is). Checked in Chrome at 1920, 1440, 1280, 1024
  and 390 px with the sample dubs (ready, partly ready, failed, deleted): the desktop page does not scroll, the wheel
  scrolls the lines, a line typed and saved with Enter, "Voice 1 line" shows, Add a language opens, nothing sticks out
  sideways, no errors. Not checked: a running dub, a wide (landscape) video (all samples are tall), a real dub, Firefox,
  Safari.
- Sixth look, the editor (same afternoon): "there can be two options landscape (yt) or portrait (insta)", each its own
  layout, improved. Tall (a reel): the video left in a slim column as wide as it is at the full height, the timeline
  under it, the lines right in three columns. Wide (YouTube): the video left, big, the timeline under it and "Now
  playing" under that (the line that plays, large, in both languages, with "Change"), the lines right in a 30rem column,
  each line stacked. The timeline got a top row: the time, "Line n of N", and buttons to the line before and after; its
  end label is gone (it ran into the one before) and words show in smaller blocks. The shape comes from the video and is
  remembered for the visit; the first open of a dub starts as wide, so a tall one moves once when its video loads. For
  testing, `lib/preview.ts` plays `public/dev-preview/wide.mp4` (a copy of the local `studio/lecture.mp4`, kept out of
  git) for the partly ready sample. The version before this was not saved as a backup. Checked in Chrome at 1920, 1440,
  1280, 1024 and 390 px with a tall and a wide sample: no page scroll on desktop, the wheel scrolls the lines, the next
  line button and Now playing follow each other, Change goes to the line's box, a line saved with Enter, "Voice 1 line"
  shows, Add a language opens, nothing sticks out sideways, no errors. A wide video at 1024 px with the sidebar open
  stacks (no room beside it). Not checked: a running dub, a real dub, a square video, Firefox, Safari.
- Seventh look, the editor (same afternoon): the lines "look very cluttered", the tall video needs "more breathing
  space", the timeline at the bottom "is not really looking good". Backup first: `editor-two-shapes-2027-01-01.tgz`.
  The lines now read like a transcript: no grey box or border per line, the dub as plain text whose box shows only on
  hover or while typing, the notes as a line of amber text, small signs under the time in place of the pills, and the
  "Changed" and "Not saved" marks gone. The video and the timeline share one white card; a tall video sits in the middle
  of it with room around it and keeps its shape. The timeline is one quiet row (the time, a thin rail with a slim bar
  per line, the playhead, the buttons to the line before and after); its words, ruler and "Line n of N" are gone. What
  went wrong in a partly ready dub is one folded line that opens. Now playing's words sit in the middle of its card, larger.
  Checked in Chrome at 1920, 1440, 1024 and 390 px with a tall and a wide sample: no page scroll on desktop, the wheel
  scrolls the lines, the next line button and Now playing follow each other, Change goes to the line's box, a line saved
  with Enter, "Voice 1 line" shows, the folded notice opens, nothing sticks out sideways, no errors. With a wide video at
  1024 px, Now playing's card has empty room above and below its words. Not checked: a running dub, a real dub, a square
  video, Firefox, Safari.
- The note on a line ("Spoken 1.3 times faster to fit its time. A shorter line sounds better.", the API's `flagReason`)
  is no longer shown, under the line or in Now playing; the author: "we don't need to show this". The timeline still
  marks those lines in amber. Checked in Chrome with the samples: the note is gone, no errors.
- The warning of a partly ready dub ("1 language did not finish · 1 note") moved from over the lines to an amber icon
  beside the languages; the author: "besides the language with icon and when hovered shows". Pointed at with a mouse,
  tapped, or opened with Enter, a card under the languages gives the reasons and "Try again"; it closes when the pointer
  leaves, on Esc, or on a tap elsewhere. And the lines got a hairline between them ("looks like one big para"), none by
  the one that plays. Checked in Chrome at 1440 and 390 px: the card opens and closes each way, fits a phone, the icon
  is reached with Tab, no errors. Not checked: a real touch screen, Firefox, Safari.
- [ ] The author's look.
- [ ] Delete what this replaced? `components/dub/DubWorkspace.tsx`, `NewDubForm.tsx`, `JobsPage.tsx`, `JobView.tsx` and
  `app/dub/jobs/page.tsx` (the redirect comes first, so it never shows). Not deleted without a yes.

## Left over from the 31 December push

**Clearing what is shown.** These went live with the push.

- [ ] The photos come from Unsplash, whose terms don't cover recognisable people, and the people in them did not agree to
  stand for Voctan. Replace them on Home (ids at the top of `components/home/RoomScenes.tsx`), About
  (`class-colour.jpg`, I4lLt9g8i3k, l7UvNkgkjJI, 01_cE4yUgOA) and Solutions (2uX_7L_10rM, l7UvNkgkjJI, Hg3BHX6U5jg).
  Worst: the reel (one face) and the class (pupils).
- [x] The demo clips (Results lecture, Studio lecture, seven industry videos) are live since 1 January 2027: the author
  said "make them clear, I need those on the site". Files in `public/clips/` (in git, about 40 MB), `isCleared: true`.
  No permission from the creators, Formula 1 or FIFA was shown to us, and our Trust section promises the speaker's yes
  to the dubbed voice: [ ] the author gets permission, or takes a clip down if someone asks.
- [ ] Someone who reads each language checks: the nine lines in the Home rooms, the gravity sentence (Tamil, Bengali) and
  the transcript (Hindi) on About, and listens once to the Results and industry dubs.
- [x] New clips (1 January 2027, the author: "updated videos for the site"): H. C. Verma, Walter Lewin, IShowSpeed and
  Dhruv Rathee dubbed again in Hindi, English, Tamil, Telugu, Bengali and Punjabi, and two for Gaming, an F1 race
  (`rooms/race`) and a World Cup football match (`rooms/match`). Both are real TV footage, not game play, so clearing
  them means the rights holders (Formula 1, FIFA). The Walter Lewin files also replace the Results clip on Home. Made
  with `scripts/makeResult.mjs`; the files came without language names, so each was found with Whisper (run on this
  machine) and by matching the originals to the old clips. All `isCleared: false`: they show under `npm run dev` and on
  the test link only. Old files: `site-clips-before-2027-01-01.tgz`.
- [ ] The Tamil dub of the podcast (the file sent as Tamil is Hindi); no new podcast files came with the rest.
- [x] New photos (1 January 2027, from the author): Home's three rooms (`public/rooms/scene-class-3`, `scene-team-3`,
  `scene-reel-3`) and all three Solutions products: Studio `public/products/studio-3`, Streamers the microphone
  (`stream-mic`), Live the match on a TV (`live-tv`; the author: "microphone in streamer, live TV one in live").
  Live is now the photo alone too: its own LIVE badge, moving language menu and caption are gone, since the photo
  shows all three. `stadium.jpg` is unused and stays until the author says it can go.
  The first copies (`-2`, from WhatsApp) looked blurry on the site (the author), so the same pictures came again as
  full-size files the same evening; new names, so no cache keeps the blurry ones. A sixth, a microphone close-up, came
  with them; it is the Streamers photo now (above). The bigger cause of the blur was ours: in the reel and team rooms
  and the Solutions cards the photo is drawn wider than its box, but `sizes` gave the box, so the browser loaded a
  file up to 3 times too small (the reel: 640 px wide, drawn 1,640 to 2,000 device pixels). Each `sizes` is now the
  drawn width, measured in Chrome at 1440 px (2x) and 390 px (3x): nothing is stretched more than 1.1 times.
- [x] New prices in rupees (the author, 1 January 2027): Starter ₹599, Creator ₹1,799, Pro ₹4,999 a month (were 499,
  1,499 and 3,999), in `lib/pricing.ts`; per minute and yearly follow by themselves (₹40, ₹30, ₹25 a minute). Dollar
  prices unchanged ($7, $19, $49). [ ] The 10-minute top-up (₹349, ₹35 a minute) now costs less per minute than
  Starter: the author to decide if that is meant.
- [x] The site said line editing was "coming soon", but the editor is live (checked on the live API: every paid plan,
  re-speaking a line costs no credits, none on Free). The FAQ answer on Home now says so, and the "Coming soon" marks
  are gone from "Edit any line" on About and Pricing.
  The old files stay in `public/` unused until the author says they can go. The two Solutions photos carry screens of
  their own, so what we drew over them is gone (the author: "just keep the photos only"); Live is unchanged.
- [x] "From one voice to ten" jittered on real phones while scrolling (the author, 1 January 2027; fine in the desktop
  phone view). The charcoal (`PageTone.tsx`) and the wheel (`VoiceRing.tsx`) were screen-fixed layers moved by script
  on every scroll step, which trails a phone's own (touch) scrolling. Below 1024 px the charcoal is now a block over the
  section and the seated wheel's frame is laid on the page, so the page carries both; the Trust wheel on Home too.
  Measured in Chrome as a 390 px phone: right after a 150 px scroll, before any script runs, the wheel is 0 px off its
  seat (the old way: 150 px). Backup: `before-phone-scroll-fix-2027-01-01.tgz`. [ ] The author checks on a real phone.
- [x] Sign-up with a 6-digit code (1 January 2027): applied from `../voctan-signup-code.patch` (from the backend work):
  `auth/EnterCode.tsx`, and sign-up, sign-in and `/dub/verify` open it. The live API already takes codes (checked). In
  `npm run dev` the code 000000 is always wrong. Checked in Chrome with sample data: a wrong code empties the box, the
  right one opens `/dub`.
- [ ] The author confirms the "Also a fit for" list on Solutions: news, podcasts, training, public information.

**Texts and legal.**

- [ ] The Grievance Officer's name (Privacy and Terms); a lawyer reads the ElevenLabs line (Terms 4(f)).
- [ ] Terms 4(b) is headed "Automated 24-Hour Deletion"; Privacy 05, Terms 4(b) and one answer on Home talk about saving
  files, which the app cannot do. Terms not checked for "depending on your plan".
- [ ] The Cookie Policy says `VOCTAN_DUB_PREFS` "(when introduced)": it now also keeps whether the sidebar is folded. And
  Google sign-in and the new cookie. The author approves new words first.
- [ ] The questions and About say any line can be edited; the pricing table says "Soon", because the screen is not built.
- [ ] Credits (the Studio demo, the app) or dubbed minutes (Pricing): the author picks one word for the site.
- [ ] The footer says a founder answers: the author confirms, or it is reworded.

**Header and footer.**

- [ ] The year in the footer is typed in as 2026: make it update by itself.
- [ ] "Request Early Access" opens the mail app: send it to `/contact`.
- [ ] "Try Voctan" leads to a login new visitors can't pass while sign-up is closed: make it a quiet "Log in" link.
- [ ] Still to come from the author: the final tagline and which products to list.

**Things that don't work yet.**

- [ ] The contact form cannot send: Zoho refuses the login in `.env.local`. Until it works, the form offers a ready-made
  email.
- [ ] Editing lines or adding a language works only for a limited time after a dub (the worker's limit), while downloads
  last longer. The dub pages should say so. Check the limit with the new worker.

**For the backend** (not asked there yet): a start and end time per stage in the job, so the six steps show exact times
after a reload; a small poster image per job, for the My dubs tiles.

**Checks not done:** Firefox and Safari (the logo motion's masks, `transform-origin` in SVG units and `:has()` are the
risky parts; also the buttons, dropdowns, wordmark and flags), a real phone, a real dub on the new API (how many people
speak, Try again; costs money, ask first), and the 404's reduced-motion hover.

**The author decides.**

- [ ] Delete what is no longer used: `components/solutions/VoiceLine.tsx`; `LogoLoader` in `components/site/Logo.tsx`,
  its `.logo-loader-*` styles and `public/brand/voctan-mark-v-left.png` / `-right.png`; `components/site/LostFloor.tsx`
  and the ghost's `.lost-*` styles; the mock clips in `public/industries/`; `public/dev-preview/results/thali/`;
  `app/lab/`.
- [ ] The policy pages still have the straight guide lines: remove them too?
- [ ] Give the admin pages the card style?
- [ ] The letters that touched (N and T, T and Y) stand apart since 30 December: no comment yet.

## When sign-up opens

Sign-up is off in the API (`SIGNUP_ENABLED` in the backend's `deploy/api.env`), so the live site shows "Early access".

- [ ] Swap the two texts that still say private beta. The FAQ on Home: "Voctan Studio is open: sign up and start on the
  Free plan." "When can I subscribe?" on Pricing: "Sign-ups are open: make an account and start on the Free plan. For a
  paid plan, contact us at contact@voctan.com and we will set it up for you."
- [ ] Try a real sign-up, a real lost password and a real Google login on voctan.com.
- [ ] Confirm with the backend that the kept hash is of the email address, and that Brevo is in France.
- [ ] `components/dub/AdminPage.tsx` says "There is no sign-up page: every account starts here."
- [ ] The box on the sign-up page says "Terms of Service" (the API's words); our page is "Terms of Use". Pick one.

## Small repo tasks

- [ ] Rename the 3 code files listed in the Naming section of `docs/standards/standards.md`
- [ ] Make the `dev` branch
- [ ] Decide whether this repo should stay public. If it does, everything in `now/` and `logs/` can be read by anyone.
- [ ] Add testing rules
- [ ] Agreements in our look: `docs/agreement-templates/2f-echo-black.png`, drawn by `make.mjs` in the same folder
  (`node docs/agreement-templates/make.mjs 2f`). Not in git, because agreements name clients.
  - Asked, not answered: make three PDFs from it (to send, for print with flat black, empty for other clients), and
    delete the older designs (`2-staircase`, `2a` to `2e`, `sign-boxes`). Don't delete them without a yes.
  - For a lawyer: the stamp duty in Delhi, and whether a free service is a valid contract.

## Older versions

Kept in `../.voctan-backups/`, outside the repo. Before a redesign, save the files as a `.tgz` there and add a row on top.

| File | What it is |
| --- | --- |
| `before-phone-scroll-fix-2027-01-01.tgz` | The charcoal and the wheel moved by script on every scroll step on phones too (`components/motion/PageTone.tsx`, `VoiceRing.tsx`) |
| `site-clips-before-2027-01-01.tgz` | The demo clips before the new files of 1 January 2027 (`public/dev-preview/rooms/`, `public/dev-preview/results/lecture/`, with an unused `voices.json`); not in git |
| `editor-two-shapes-2027-01-01.tgz` | The editor with a layout per video shape, before the lines, the video's room and the timeline were made calmer (1 January 2027): lines with a grey box each and borders, the timeline as a card of boxed blocks with a ruler (`components/dub/editor/`, `DubPlayer.tsx`, `lib/preview.ts`) |
| `editor-before-video-on-top-2027-01-01.tgz` | The editor before the video went on top (1 January 2027): one screen that never scrolls, the video left, the languages and timeline under it, the lines in a column on the right (`components/dub/editor/`, `DubPlayer.tsx`) |
| `editor-before-redo-2027-01-01.tgz` | My dubs and the editor before the editor was remade (1 January 2027): the lines in a strip under the video, a pencil to change one, the side panel (`components/dub/editor/`, `CreateBar.tsx`, `DubHome.tsx`, `JobList.tsx`) |
| `studio-2026-12-31.tgz` | The studio, set aside on 31 December: New dub and My dubs on one page like a video editor, line editor, Add a language, glossary page (`app/dub/`, `components/dub/`, `lib/api.ts`, `lib/preview.ts`, `lib/site.ts`, `next.config.ts`) |
| `before-studio-2026-12-31.tgz` | The dub app before the studio, and before My dubs took in New dub and the editor (1 January 2027; the code was the same): New dub and My dubs as two pages, a dub on its own page (`app/dub/`, `components/dub/`, `lib/api.ts`, `lib/dub.ts`, `lib/preview.ts`, `lib/site.ts`, `app/globals.css`, `next.config.ts`) |
| `before-studio-photo-2026-12-29.tgz` | The Studio product as a diagram: one small video and three copies of it on violet (three files) |
| `before-product-scenes-2026-12-29.tgz` | The three products with drawn people and letters inside, and longer texts (three files) |
| `before-voice-line-2026-12-29.tgz` | How it works with the incoming voice as a white voice message with a microphone (two files) |
| `before-voice-in-2026-12-29.tgz` | How it works with a loose row of bars as the voice, and the steps as four columns under thin lines (two files) |
| `before-voice-fan-2026-12-29.tgz` | How it works as four tiles beside the wheel, holding the page still for 2.6 screens (four files) |
| `before-pricing-redesign-2026-12-29.tgz` | The Pricing page with a small wheel on each plan, the title on the left and Enterprise as a violet band |
| `before-plan-wheels-2026-12-29.tgz` | The plan pictures with the drawn person, the caption and the watermark (`components/pricing/`, `lib/pricing.ts`) |
| `before-room-insides-2026-12-29.tgz` | The three cards on Home with a photo and a black bar of languages each (`components/home/Rooms.tsx`) |
| `before-room-cards-2026-12-29.tgz` | The three rooms on Home as dark photos that fill the screen (`components/home/Rooms.tsx`, `public/rooms/`) |
| `before-player-swap-2026-12-30.tgz` | The Solutions players with purple-toned photos, "Next video" on the picture, the sound button in the bar and the "AI-dubbed demo" label (three files; the toned photos are still in `public/rooms/`) |
| `before-404-ghost-2026-12-30.tgz` | The 404 page with a plain "404" and language names in floating capsules (`app/not-found.tsx`, `app/globals.css`) |
| `before-404-2026-12-30.tgz` | `app/globals.css` before the page-not-found styles (`.lost-rings`, `.lost-word`); `app/not-found.tsx` is new |
| `before-player-languages-2026-12-30.tgz` | The Solutions video player with the language pills over the picture (`RoomVideos.tsx`) |
| `before-trust-sparkle-2026-12-30.tgz` | The Trust levels in smooth white, before the soft sparkle (`app/globals.css`) |
| `before-logo-motion-2026-12-31.tgz` | Loaders and states before the experiment's picks: `LogoLoader` in the dub app, spinners on busy buttons, the 404 with the staircase and ghost (`globals.css`, `layout.tsx`, `not-found.tsx`, `States.tsx`, `Session.tsx`, `DubSteps.tsx`, `DubWorkspace.tsx`, `JobList.tsx`, `auth/shared.tsx`, `AccountPage.tsx`) |
| `before-backend-v1-site-b-c-2026-12-31.tgz` | The site before Parts B and C of the new-backend changes (`NewDubForm.tsx`, `DubWorkspace.tsx`, `lib/api.ts`, `lib/pricing.ts`, `PlanPanel.tsx`, `lib/legal/privacy.ts`, `Faq.tsx`, `public/legal/`) |
| `before-backend-v1-site-2026-12-31.tgz` | The site before the new-backend changes, Part A (`lib/api.ts`, `lib/dub.ts`, `lib/preview.ts`, `lib/legal/privacy.ts`, `JobView.tsx`, `DubWorkspace.tsx`, `JobList.tsx`, `app/dub/jobs/page.tsx`, `Hero.tsx`, `Faq.tsx`, `StudioDemo.tsx`, `admin/Dubs.tsx`) |
| `before-no-voice-line-2026-12-31.tgz` | "From one voice to ten" with the wavy line into the wheel (`HowItWorks.tsx`, `VoiceLine.tsx`, `solutions.css`) |
| `before-ring-perf-2026-12-31.tgz` | The wheel with `--rot`/`--c`/`--f` on its root and 120 separate bars (`VoiceRing.tsx`) |
| `before-plan-table-slide-2026-12-31.tgz` | The plan table with the feature names pinned on phones too (`PlanTable.tsx`) |
| `before-made-for-phone-2026-12-31.tgz` | About's "Made for" heading at 9.2% of the phone's width (`UseCases.tsx`) |
| `before-footer-three-columns-2026-12-31.tgz` | The phone footer with Products and Legal stacked in one column (`Footer.tsx`) |
| `before-mobile-tighten-2026-12-31.tgz` | Phones before the smaller titles, the 16 px margin and the tighter footer (`globals.css`, `Footer.tsx`, eight cards) |
| `before-state-switch-2026-12-31.tgz` | My dubs before the development-only `?state=` switch (`JobList.tsx`) |
| `before-logo-only-loader-2026-12-31.tgz` | The logo loader inside a white disc on pale rings with echoes (`States.tsx`, `app/globals.css`) |
| `before-logo-loader-2026-12-31.tgz` | The loading state with "One moment" changing language in the white disc (`States.tsx`, `Logo.tsx`, `app/globals.css`) |
| `before-dub-states-2026-12-31.tgz` | The dub app's loading, error and empty states as a spinner, an icon in a square, and a dashed card (`Session.tsx`, `JobList.tsx`, `JobView.tsx`, `app/globals.css`) |
| `before-my-dubs-grid-2026-12-31.tgz` | My dubs as one list of rows with a small dark square, the status and the language chips (`JobList.tsx`) |
| `before-dub-plain-cards-2026-12-30.tgz` | The dub app's white cards with the site's pale violet wash (`AppShell.tsx`, `app/globals.css`) |
| `before-dub-steps-2026-12-30.tgz` | A dub's progress as a bar and nine stages in two columns (`JobView.tsx`), and the sign-in window before the rings were kept (`AuthFrame.tsx`, `AuthBackdrop.tsx`) |
| `before-auth-split-2026-12-30.tgz` | The sign-in pages as one card in the middle under a pale wash (`AuthFrame.tsx`, `shared.tsx`) |
| `before-scroll-button-2026-12-30.tgz` | `app/layout.tsx` and `SmoothScroll.tsx` before the round scroll button (`ScrollButton.tsx` is new) |
| `before-about-translate-2026-12-30.tgz` | The About cards "Hinglish, understood" (a sentence with a microphone) and "Edit any line" (an English transcript with "Speak again"), still (`FeatureArt.tsx`, `Features.tsx`, `about.css`) |
| `before-wordmark-still-2026-12-30.tgz` | The language wordmark with whole names laid out inside the letters (corners left empty) that flew in from all sides (`WordmarkWords.tsx`, `app/globals.css`) |
| `before-wordmark-no-hover-2026-12-30.tgz` | The language wordmark with names that parted round the pointer and turned violet (`WordmarkWords.tsx`, `app/globals.css`) |
| `before-wordmark-particles-2026-12-30.tgz` | The language wordmark as rows cut by the letters, with names flying over it and dubbing under the pointer (`WordmarkWords.tsx`, `Footer.tsx`, `app/globals.css`) |
| `before-wordmark-motion-2026-12-30.tgz` | The language wordmark rising from behind its line, without the flight or the pointer (`Footer.tsx`, `app/globals.css`) |
| `before-wordmark-words-2026-12-30.tgz` | The footer's wordmark in plain white (`Footer.tsx`, `app/globals.css`) |
| `before-button-contrast-2026-12-30.tgz` | The main button with a light violet end and dark bars, and the price switches with a white pill (`app/globals.css`, `Pricing.tsx`, `Button.tsx`) |
| `before-phone-flags-2026-12-30.tgz` | The phone's country code as letters ("IN +91"), before the flags (`ContactForm.tsx`, `Select.tsx`, `package.json`, `package-lock.json`) |
| `before-contact-background-2026-12-30.tgz` | The Contact page with the wheel and the lavender wash, and the form card with its gradient (`app/contact/page.tsx`, `ContactForm.tsx`, `app/globals.css`) |
| `before-language-list-2026-12-30.tgz` | The languages on the contact form as pills that wrap freely (`ContactForm.tsx`) |
| `before-contact-revert-2026-12-30.tgz` | The Contact page after the reference picture: rows at the bottom left, a flat violet panel, the languages as ten boxes (`app/contact/page.tsx`, `ContactForm.tsx`) |
| `before-contact-all-fields-2026-12-30.tgz` | The Contact page with the channel, publish and language questions folded away (`app/contact/page.tsx`, `ContactForm.tsx`) |
| `before-contact-calm-2026-12-30.tgz` | The Contact page with dark tiles under the words and the longer form in a card (`app/contact/page.tsx`, `ContactForm.tsx`) |
| `before-contact-rows-2026-12-30.tgz` | The Contact page with a large dark card of flowing lines on the left (five files) |
| `before-contact-card-back-2026-12-30.tgz` | The Contact page with the form on a white level from the right edge (five files) |
| `before-contact-level-2026-12-30.tgz` | The Contact page with the form in a card over the wheel, and the footer without social links (six files) |
| `before-own-dropdowns-2026-12-30.tgz` | The browser's own dropdowns and scrollbars (`ContactForm.tsx`, `admin/`, `app/globals.css`) |
| `before-founder-initials-2026-12-30.tgz` | The founders' line with a black circle of initials before each name (two files) |
| `before-founder-line-2026-12-29.tgz` | The founders as three cards with portrait, role and work |
| `before-founder-cards-2026-12-29.tgz` | The founders under one thin drawing, a voice that opens into ten lines |
| `before-founders-end-2026-12-29.tgz` | The founders after the opening of the About page, with their questions in large type |
| `before-made-for-photos-2026-12-29.tgz` | The end of the About page as words only (`components/about/UseCases.tsx`) |
| `before-about-title-2026-12-29.tgz` | The About page titled "Three people. Ten languages." (`app/about/`, `components/about/`) |
| `before-feature-colour-photo-2026-12-29.tgz` | The About page's white cards with the violet photo and one language (`components/about/`) |
| `before-feature-stages-2026-12-29.tgz` | The About page's cards filled with solid violet (`components/about/`) |
| `before-feature-solid-2026-12-29.tgz` | The About page's cards pale, with gradients and a lit edge (`components/about/`) |
| `before-feature-panels-2026-12-29.tgz` | The About page's light cards with words and curved lines (`components/about/`) |
| `before-feature-lines-2026-12-29.tgz` | The About page's cards with bars and boxes inside (`components/about/`) |
| `before-about-text-2026-12-29.tgz` | The About page with the wheel, a card for each founder and the three drawn rooms |
| `before-home-curve-2026-12-29.tgz` | The three rooms on Home with plain rounded corners (`components/home/Rooms.tsx`, `components/motion/`) |
| `before-video-only-2026-12-29.tgz` | The industry videos in a white window, side by side, with the languages under them (`components/usage/`) |
| `before-rows-back-2026-12-29.tgz` | The industries as one section in the style of Voctan Studio, moving on by itself (`components/usage/`) |
| `before-rooms-window-2026-12-29.tgz` | The industries as three rows, left and right in turn (`components/usage/`) |
| `before-studio-first-2026-12-29.tgz` | The Usage page with How it works before Voctan Studio |
| `before-dark-rise-2026-12-29.tgz`, `before-wheel-rides-2026-12-29.tgz` | The Usage page fading through grey into How it works (`components/usage/`, `components/motion/`) |
| `before-app-layers-2026-12-29.tgz`, `before-app-layers-docs-2026-12-29.tgz` | The Usage page with the drawn board on top, and the app with a sidebar that doesn't fold |
| `before-pricing-details-2026-12-29.tgz` | The Pricing page with a closed table and a price for institutions |
| `before-studio-steps-2026-12-29.tgz` | "One upload. Every language." with Jiya's three grey boxes (two files) |
| `before-jiya-studio-2026-12-29.tgz` | The Usage page with our dark window for "One upload. Every language." (`components/usage/`, `lib/playbook.ts`) |
| `before-full-rooms-2026-12-29.tgz` | The three rooms in a framed window, cards on phones (one file and the photos) |
| `before-home-rooms-2026-12-29.tgz` | The home page without the three rooms |
| `before-pricing-page-2026-12-29.tgz` | The prices as a section of the home page |
| `before-statement-metrics-2026-12-29.tgz` | The home statement with a flat underline and no numbers (one file) |
| `before-trust-wheel-right-2026-12-30.tgz` | The rules on the left, touching each other, and the title on the right, no wheel (`Trust.tsx`, `app/globals.css`) |
| `before-trust-mirror-2026-12-30.tgz` | The rules on the right and the old three-part title on the left (`Trust.tsx`, `app/globals.css`) |
| `before-trust-blend-2026-12-30.tgz` | The three rules as cards that stand in and out, with coloured edges, icons, ticks and a small drawing (`Trust.tsx`) |
| `before-trust-reference-2026-12-30.tgz` | The three rules in one light card beside the whole wheel (`Trust.tsx`, `VoiceRing.tsx`) |
| `before-trust-simple-cards-2026-12-30.tgz` | The Trust section as a dark panel with one voice line through it (`Trust.tsx`, `VoiceLife.tsx`, `VoiceRing.tsx`) |
| `before-trust-voice-2026-12-30.tgz` | The three rules as large plain text, with half the wheel on the right (`Trust.tsx`, `VoiceRing.tsx`) |
| `before-trust-text-2026-12-30.tgz` | The three rules as cards with icons beside the whole wheel, which names each one (`Trust.tsx`) |
| `before-one-line-headline-2026-12-30.tgz` | The Trust title in three lines with "Your" in grey, the wheel fixed on the right (`Trust.tsx`) |
| `before-tagline-2026-12-30.tgz` | The letters before touching pairs were pushed apart, and the Trust title in one shade (`scripts/font/`, `app/fonts/`, `Trust.tsx`) |
| `before-trust-cards-back-2026-12-30.tgz` | "Your Voice. Your Identity. Your Control." as one shape cut in three (`Trust.tsx`) |
| `before-trust-cut-2026-12-30.tgz` | The three rules on a curve around the wheel (`Trust.tsx`, `VoiceRing.tsx`) |
| `before-trust-wheel-2026-12-30.tgz` | "Your Voice. Your Identity. Your Control." as three cards beside the wheel (`Trust.tsx`, `VoiceRing.tsx`) |
| `before-buttons-and-letters-2026-12-30.tgz` | The glossy buttons with loose bars, and the letters with a slanted S and a cut zero (`components/`, `app/globals.css`, `app/fonts/`, `scripts/font/`, `public/brand/`, `public/app/`) |
| `before-accounts-2026-12-30.tgz` | The dub app with only a login page, and Free with 5 minutes on Pricing (`app/dub/`, `components/dub/`, `components/pricing/`, `lib/`) |
| `before-solutions-2026-12-30.tgz` | The Solutions page under its old name Usage (`app/usage/`, `components/usage/`), GST on Pricing and in the Terms |
| `before-font-merge-2026-12-30.tgz` | Voctan Display with overlapping shapes: on Windows 3, 9 and some letters showed with pieces missing |
| `before-original-mark-2026-12-30.tgz` | Language buttons on the videos without the "Original" sign |
| `before-auto-videos-2026-12-30.tgz` | Industry videos that change only by the button |
| `before-button-mark-2026-12-30.tgz` | Buttons with the arrow in a white circle |
| `before-content-pdf-2026-12-29.tgz` | All texts before the content changes, with the old Privacy and Terms and their PDFs |
| `before-same-staircase-2026-12-29.tgz` | The home statement with wider, paler white curves than the dub page (two files) |
| `before-soft-terraces-2026-12-29.tgz` | The home statement with clear edges on the white curves behind it (two files) |
| `before-hero-merge-2026-12-29.tgz` | The hero without the merge into the wheel (`app/page.tsx`, `globals.css`, `components/home/`, `components/motion/`) |
| `before-studio-window-2026-12-29.tgz` | The Usage page with the "See Voctan at work" dashboard and the steps as tilted cards on a dotted road |
| `before-small-speakers-2026-12-28.tgz` | The hero's curve with two large speakers, "You speak Hindi" and "They hear Tamil" (two files) |
| `before-speaker-curve-2026-12-28.tgz` | The hero's curve with seven small stops: icons, the logo, letters (three files) |
| `before-wheel-drawing-2026-12-28.tgz` | The pale rings with the fan of fine lines as the hero's drawing (four files) |
| `hero-samples-page-2026-12-28.tgz` | The page that drew the six samples of the first frame (pictures in `../voctan-hero-samples/`) |
| `before-clearer-rings-2026-12-28.tgz` | The pale rings as flat steps of colour that ran out on the left (two files) |
| `before-echo-rings-2026-12-28.tgz` | The hero and Results on the plain page, without the pale rings (`app/page.tsx`, `globals.css`, `components/home/`) |
| `before-fan-motion-2026-12-28.tgz` | The hero with the still fan (two files) |
| `before-three-pages-2026-12-28.tgz` | Two pages, Home and About (`/industries`), without prices or founders (the whole site) |
| `before-clip-notes-2026-12-28.tgz` | The clips without the "AI-dubbed demo" label (four files) |
| `before-live-dashboard-2026-12-28.tgz` | The playbook as a recording of the app under four steps (two files and the video) |
| `before-industries-swap-2026-12-28.tgz` | The home page with three industry cards and mock clips, the About page with the large drawn rows |
| `before-about-redesign-2026-12-28.tgz` | The About page with the step list, the sideways product panels and the stacking industry cards |
| `playbook-recorder-2026-12-28/` | The scripts that made today's close-up playbook video |
| `before-playbook-zoom-2026-12-28.tgz` | The playbook with descriptions beside a wider recording (two files and the video) |
| `one-surface-footer-2026-12-28.tgz` | The footer and the closing call as one large dark surface (one file) |
| `tapered-fade-2026-12-28.tgz` | The Results window with its left, top and bottom melting into the page (two files, the masks and their script) |
| `before-tapered-fade-2026-12-28.tgz` | The Results window with a coarse, grainy edge that also showed above and below the picture (two files and the masks) |
| `before-soft-dark-2026-12-28.tgz` | The Results window with short fades on the left, top and bottom (two files) |
| `before-top-bottom-fade-2026-12-28.tgz` | The Results window with only the left side faded (two files) |
| `before-left-fade-2026-12-28.tgz` | The Results window with four sharp edges (two files) |
| `open-layout-2026-12-28.tgz` | The Results section with the words straight on the page and only the video framed (two files) |
| `before-open-layout-2026-12-28.tgz` | The Results window with a small soft blur at the bottom (two files) |
| `before-melt-2026-12-28.tgz` | The Results window with a hard bottom edge and a purple haze around it (two files) |
| `before-sparkle-haze-2026-12-28.tgz` | The Results window with a strip of dots under it (two files) |
| `before-shade-2026-12-28.tgz` | Before the soft shade behind the Results window (two files) |
| `before-results-window-2026-12-28.tgz` | The Results section as a small player under a heading (one file) |
| `before-voice-fan-2026-12-28.tgz` | The hero with the thin voice line (two files) |
| `before-voice-line-2026-12-28.tgz` | The hero with the moving sound bars (two files) |
| `before-simplify-2026-12-28.tgz` | Before the simplification, with the first playbook video and industry clips |
| `before-results-redesign-2026-12-28.tgz` | The first Results section, bars that open into the picture |
| `before-playbook-2026-12-28.tgz` | Before the playbook and the voice wave |
| `before-spacing-pass-2026-12-28.tgz` | Before the smaller sizes and wider column |
| `sculpt-pass-finished-2026-12-28.tgz` | The full redesign, finished, with 3D objects |
| `before-sculpt-pass-2026-12-27.tgz` | The full redesign before the 3D objects |
| `before-deepgram-redesign-2026-12-27.tgz` | Before the full redesign |
| `hero-player-2026-12-28/` | The old hero player, the product list, and the scripts that record the playbook video |
