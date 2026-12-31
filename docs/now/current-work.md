---
title: Current work
author: Aditya
owner: Aditya
status: active
updated: 2026-12-30
purpose: Everything in progress in this repo, one section per piece of work.
---

# Current work

- [Where things stand](#where-things-stand)
- [Home page](#home-page)
- [Results section](#results-section)
- [Three pages, prices and founders](#three-pages-prices-and-founders)
- [Solutions page](#solutions-page)
- [Videos on the Solutions page](#videos-on-the-solutions-page)
- [Header and footer](#header-and-footer)
- [Make the site match the product](#make-the-site-match-the-product)
- [Accounts: sign-up, Google, my account](#accounts-sign-up-google-my-account)
- [Plans on the admin page](#plans-on-the-admin-page)
- [Small repo tasks](#small-repo-tasks)

## Where things stand

30 December 2026. "The author" on this page is Aditya.

**Nothing since `14087ea` (25 December) is committed or pushed.** All the work below is only on the author's laptop, about
110 changed or new files and folders, together with this docs folder. The live site is still the 25 December version.

- Don't discard, reset or stash changes in this repo: there is no other copy of the latest work.
- `AdminPage.tsx`, `lib/api.ts` and `lib/dub.ts` also hold unfinished work from other chats. Leave it as it is.
- When the author says "push", follow "Before a push" in `docs/standards/standards.md` first.

## Home page

Status: in progress. The author is still changing the structure, section by section.

A full redesign was tried and undone on 28 December: the author asked for the site as it was on 27 December, 6:30 pm. What
the site looks like now, and what was turned down, is in `docs/architecture/overview.md`.

Changed since going back:

- [x] One light card style (`.card`) on every page except the admin pages
- [x] Smaller sizes, more empty space, a wider content column
- [x] Hero: soft pale rings around the wheel as the background, down to the end of Results, and the drawing on one of
  those rings: a person who speaks Hindi, Voctan, and the same person in three languages. The author wants it subtle and
  meaningful: icons said nothing, two large speakers were too much. Waiting for the verdict on the small ones.
- [x] Hero, 29 December: as the page starts to scroll, the people on the curve come together in the logo, and the logo becomes
  the centre of the wheel (the author's idea). Waiting for the verdict.
- [x] Three rooms after the statement, 29 December: the stacking cards of the first About page (still live at
  voctan.com/industries), which the author asked for by name, now with colour photos and short texts. Turned down: the
  dark rooms that filled the whole screen, from the idea in pull request #3. The author likes the cards; their insides were
  redone so that each shows its own title (before: a photo with a black bar of languages on all three). Waiting for the
  verdict on that.
- [ ] Before a push: open the photos on unsplash.com and check the licence. The ids of the three on Home are at the top
  of `components/home/RoomScenes.tsx`; the Solutions page has 2uX_7L_10rM, l7UvNkgkjJI and Hg3BHX6U5jg. Our check was blocked by the site. The people in them did not agree to stand for Voctan.
  Unsplash's terms do not cover recognisable people, logos or artwork, so **replace these photos before a push**, on Home,
  About and Solutions. Worst: the reel (one face, shown as if they use Voctan) and the class (pupils).
- [ ] Someone who reads each language checks the nine short lines in the rooms
- [x] The three-product list is off the home page. It stays on `/solutions#products`.
- [x] The statement holds the page for less than one screen of scrolling, not two
- [x] Simplified by the author's rules for the look (in `docs/architecture/overview.md`). Light cards are smooth, on every
  page that has them. Off the home page: the straight guide lines, the four fact cards under the statement, and the labels
  over the industry clips.
- [x] The dashboard and the industry rows moved to the Solutions page, and the prices came in their place: see
  [Three pages, prices and founders](#three-pages-prices-and-founders)

**"Your voice, identity and control."** (`components/home/Trust.tsx`), redesigned on 30 December. The author likes the pale levels
("good work") and the new title. The latest arrangement waits for the verdict.
On 30 December the three levels got our sparkle, made like the black one ("add it like we have added the texture in
black"): the same three layers (violet glints, violet flecks and a faint grain) as `--graphite-light` in `globals.css`,
with the same sizes and positions as `--graphite`, used by `.page-level::before`. Turned down on the way: flecks and glints
alone (too soft), a stronger grain (dusty), a grain that made the white grey.

- The author wants it subtle: text and simple boxes, few colours, and parts that belong to the page instead of floating on it.
  Now, on the left: the title, the intro, the three rules with space between them, and the link. Each rule lies on a pale level of
  the page that comes in from the left edge (`.page-level` in `globals.css`), like the white staircase behind the home statement. The
  middle one reaches further out, an idea from a picture the author sent. No icons or borders. The whole wheel is
  on the right ("Yours, your voice"), and pale behind the rules on phones and tablets.
- Turned down on 30 December: large plain text with half the wheel ("too simple and plain"), a dark panel with one voice line
  through the three phrases ("it's too much"), and the author's picture followed too closely, with a small drawing over the
  title, coloured edges, icons and ticks ("horrible").
- The headline says "your" once. Turned down: "Your Voice. Your Identity. Your Control.", which repeats the word three times.
- [x] The faint wheel behind the three rooms vanished as soon as that section settled. It now stays behind all three cards, goes
  out, and fades in at its place in Trust (`GOES_OUT` and `COMES_IN` in `VoiceRing.tsx`).
- [x] Types and lint pass. No errors, and nothing scrolls sideways, at 320, 390, 768, 1024, 1280, 1440 and 1920 px.
- [x] The full build passes and the test link runs on it (30 December).
- [ ] The letters that touched (N and T, T and Y) stand apart since 30 December, in every title of the site. Nothing is cut off
  at 320, 390, 1280 and 1920 px. The author has not commented on it.

**The main button's end piece and the price switches** (30 December, the author: "contrast is horrible"). Waiting for the
verdict.

- The cut button's end is a deep violet (`violet-600`) with white bars, on light and dark pages alike; on hover a lighter
  violet (`violet-500`). Before: a light violet (`violet-400`) with dark bars. White bars measure 5.7:1 against it, 3.9:1 on hover.
- The bars already moved when the pointer was on the label, not only on the bars (`.btn:hover`), once for 0.9 s; with dark
  bars on light violet it was easy to miss. Checked with a mouse in Chrome on the Solutions page and the footer.
- On `/pricing` the chosen side of Monthly/Yearly and ₹/$ is black with our sparkle and white words, like the main button;
  "2 months free" turns pale violet on it. Before: a white pill.
- [ ] Look at it in Firefox and Safari.

**Dropdowns and scrollbars** in our own look (30 December, the author's wish). Waiting for the verdict.

- `components/ui/Select.tsx` replaces the browser's own list: the country code on `/contact` (with a search field) and the two
  plan pickers in admin. Use it for every new dropdown.
- Every scrollbar is a round violet bar without arrows (`globals.css`). Touch screens keep their own. Firefox takes only the colours.
- [x] Mouse, keyboard, touch and search work in Chrome. Types and lint pass.
- [ ] Try them once in Firefox and Safari.

**The Contact page and our social links** (30 December). The author likes it with the staircase and the white card ("much
better, good work").

- As it was before: the full form in a card, and the words on the left. New: X, Instagram and LinkedIn as three more rows
  like the mail one (a dark tile and the name). The straight guide lines are gone from this page.
- **No wheel and no lavender wash on this page** (the author, 30 December: the wheel in the background was not liked, and
  the wash's lavender patch behind the rows looked odd). In their place the home statement's white staircase rises from
  the top-left corner (`components/contact/ContactTerraces.tsx`, `.is-contact` in `globals.css`): the solid level is sized
  from the words, so the title, the line and the four rows stand on it and no edge runs through a word, and the other five
  levels follow it close together and fade out before the form. The words no longer stay on screen while the form scrolls,
  or they would slide across the edges. Turned down on the way: the staircase in the top-right corner behind the form (only
  straight bits showed around the card), pale rings from the top-right corner, and white levels behind the words (they read
  as two cards pasted on the page).
- **The form's card is plain white,** without the gradient of `.card` (the author, 30 December). Its edge and soft shade
  stay. Other cards keep their gradient.
- **The form shows every question, always** (the author): they tell us who comes and what they need.
- **"Languages you need" is a list with round tick boxes** (the author's pick, 30 December): its own script and the English
  name on one line, two columns on laptops and tablets, one on phones. Turned down: pills that wrap freely (rows that don't line
  up). Every chip and "pick any" hint now has a real space in its text, so a copy or a screen reader no longer reads
  "needpick any" or splits a language over two lines.
- **The phone's country code shows flags** (the author, 30 December): the button shows the flag and "+91", and every row of
  the list has its flag before the name. All flags sit in one file, `public/flags.svg`, made by `node scripts/makeFlags.mjs`
  from the `country-flag-icons` package (MIT, a dev dependency, the author's pick over emoji flags, which Windows shows as two
  letters). Run the script again after adding a country to `lib/dialCodes.ts`. About 40 KB once compressed, loaded with the
  page and then kept. Checked in Chrome at 1440, 390 and 320 px; not in Firefox or Safari. At 320 px a long name such as
  "American Samoa" ends in "…".
- Reverted on 30 December, at the author's word: a layout after the author's reference picture (the rows at the bottom left,
  the form on a flat violet panel), first with the channel, publish and language questions folded behind "+ Add your channel
  and languages · optional" ("how is one going to make use of our site?"), then with them back and the languages as ten
  boxes. Turned down before that: the form on a white level from the right edge, with fields as single lines ("it was much
  better before"), and a large dark card with flowing lines and white buttons on the left ("worst possible design").
- X, LinkedIn and Instagram are on this page and in the footer of every page. Addresses in `lib/site.ts` (`socials`), signs in
  `components/site/Socials.tsx`.
- [x] No errors and no sideways scroll at 320, 390, 768, 1024, 1280, 1440 and 1920 px. Types and lint pass.
- [ ] A real message was not sent: the mailbox login is still refused (see the contact form below).

To do:

- [ ] The author decides: the policy pages still have the straight guide lines. Remove them too?
- [ ] The author's next step: more structural changes, then maybe a reset to an older version. Ask which one, and keep
  the dark footer.
- [ ] Give the admin pages the card style, if the author wants it

Older versions are in `../.voctan-backups/`, outside the repo:

| File | What it is |
| --- | --- |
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

## Results section

Status: in progress. Made simpler on 28 December by the author's rules for the look, waiting for the verdict.

"Same voice. New language.", right after the hero. One large charcoal window holds the words, a lecture, six languages
and the button. It has clean, rounded edges on all four sides. The picture plays silently. Pick a language and it goes on in that voice, and the
button says which one is playing ("Hearing in Hindi"). The speaker button in the top right corner turns the voice off
and on while the picture goes on.

- **Another video:** run `node scripts/makeResult.mjs` (how to is at the top of the file), then change `lib/results.ts`.
- **Only a cleared video goes live.** With `isCleared: false` the section shows under `npm run dev` only, and a real build
  leaves it out. The files are in `public/dev-preview/`, which is not in git: move them when the video is cleared.
- **The private test link shows every clip**, cleared or not (the author's yes, 30 December). Its build is made with
  `NEXT_PUBLIC_UNCLEARED_CLIPS=on npx next build` (`lib/clips.ts`). Never set that on Vercel.
- The author chose this plain window on 28 December, after trying it with edges that blend into the page.
- Turned down: edges that fade or blend into the page (four versions), words straight on the page beside a framed video, blur, haze or dots under the picture, a small player under a separate heading, bars that open into the picture, and a band with cut corners, sound meters and a glow.

- [ ] The author confirms we may use the lecture video, and that the speaker agreed to the dub
- [ ] Someone who speaks each language listens to it once. The languages were told apart by a speech model.
- [ ] The author deletes `public/dev-preview/results/thali/`, which is not used any more

## Three pages, prices and founders

Status: built on 28 December at the author's request, waiting for the verdict. Home, Solutions and About are listed section by
section in `docs/architecture/overview.md`.

- **Solutions** (`/solutions`) has How it works and the products from the old About page, and the dashboard and the industry rows
  from Home. Named Usage until 30 December, when the author renamed it; `/usage` and `/industries` lead to it.
- **Prices** have their own page, `/pricing`, since 29 December (the author asked). They were on Home for a day. They come from `docs/business/pricing-model.md` in the backend repo. New, and not in that doc yet:
  **captions, a premium feature from Starter up** (the author, 28 December).
- **More on the Pricing page,** 29 December (the author asked): the comparison is open and right after the prices, three
  sliders find a plan, and "Institutions & Studios" is now "Enterprise", with details and no price. Waiting for the verdict.
- **No GST anywhere on the site** (the author, 30 December): not on Pricing, in the plans or in the Terms, until the
  company is registered and has a GST number. Then prices have to say again whether tax is included.
- **No comparison with other platforms,** by name or by price (the author, 30 December).
- **"Soon" marks** what a plan promises but we have not built: captions, editing a line, saved voices, the priority queue,
  team seats and reserved servers. Remove `isSoon` in `lib/pricing.ts` when one ships.
- **About** (`/about`) was redone on 29 December (the author asked): words straight on the background, no wheel, cards or
  drawings. The layout of "Everything a good dub needs, built in." stays, with new insides. Waiting for the verdict.
  "Made for classrooms, arenas and studios." has a colour photo beside each word, cropped from pull request #3
  (I4lLt9g8i3k, l7UvNkgkjJI, 01_cE4yUgOA). Turned down: the same words large on the left with the text off to one side.
  The founders are one quiet line at the end of the page, names with the LinkedIn sign (the round initials went on 30 December, the author's wish). Turned down, as
  too much attention for this: their questions in large type, a thin drawing over the names, and a card for each.
  **Don't say how many people we are,** anywhere on the site (the author, 29 December): the title was "Three people. Ten
  languages."
  Turned down: a title from edge to edge with the sentences off to one side; plain bars and boxes inside the cards, which
  looked dead; and curved lines in the light cards. The author likes the dark card with its lines. The other cards
  show pieces of the product, after five references from the author, with clear edges and the
  colour only on the pieces. Turned down: pale cards with gradients (blended), and cards filled with violet ("dyed").
  The author asked for the classroom photo in full colour (`public/rooms/class-colour.jpg`, a crop of I4lLt9g8i3k from
  pull request #3).
- A link straight to a section, such as `/#faq`, now lands right on slow devices too
  (`components/motion/SmoothScroll.tsx`).

- [ ] The author approves the prices for the public: they were to stay off the site until sign-ups open. A push shows them.
- [x] The names link to each founder's LinkedIn page, with its sign (30 December).
- [ ] Files kept: the plans say 3, 14 or 30 days. The questions say 30 days for everyone.
- [ ] The questions and the About page say any line can be edited. The table says "Soon", because the screen is not built.

## Solutions page

Status: its top, How it works and the products were redesigned on 28 December after three references from the author, waiting
for the verdict.

- [x] **The wavy line into the wheel is gone** (the author, 31 December: "it looks horrible"). On desktop the space left
      of the wheel now holds the sentence that goes in: a small "In · हिन्दी", the Hindi line, and its English under it.
      It steps back while Translate and Speak play. On phones nothing stands above the wheel any more; the title says
      it. `VoiceLine.tsx` is no longer used and has not been deleted. Two other texts were tried and not chosen: a
      plain "You speak once, in Hindi or English…", and the line with a violet bar and "Ten voices out →".

- [x] **"From one voice to ten" no longer stutters on phones** (the author, 31 December). The cost was the wheel
      (`VoiceRing.tsx`): each scroll step set `--rot`, `--c` and `--f` on it, and its 120 bars and names inherited
      them, so the whole wheel was restyled every frame; and the 120 bars were 120 lines rewritten every frame. Now
      the turn and fades are written straight onto the four parts that use them, the bars are one path, and on
      phones and tablets the bars move half as often. Measured in Chrome as a 390 px phone, scrolling 1,800 px
      through the scene: with the CPU 4x slower 46 fps before, 60 after; 6x slower 43 before, 54 after (60 with
      no wheel at all). Looks the same on phone and desktop. Not checked on a real phone.

- Asked for by the author: the steps run left to right and then below, told with pictures; the wheel's centre swaps
  contrast at each step; no wheel around the products; another way to show the three products; our theme only.
- Left out on purpose: client logos, testimonials and numbers, which the references have and we don't.
- How it works, redone twice on 29 December. The tiles of Jiya's About page pull request (#3) looked horrible to the author
  and took too long to scroll through. Now it is one picture on one screen: a voice goes into the wheel and ten come out.
  The author likes it. The steps were redone after that, on a curve, and the incoming voice twice: loose bars and a
  white voice message were both turned down, and now it is a flowing line. Waiting for the verdict on those two. Keep: not much text, no large drawings of people, and no holding the page.
- The three products, 29 December: the author likes the bars, but found the inside bland and hard to understand. Now a real
  photo with one clear scene each, shorter sentences and three points. The first Studio picture, a diagram of small copies on
  violet, was turned down; now it is one full photo like the other two. Waiting for the verdict. The points of Studio name
  only what works today; Streamers and Live say "Coming soon".
- Both pull requests are open and not merged. They run on their own in `../voctan-prs/`.
- [x] Top, 29 December: a finished dub from the real app lies over the first screen of the home page, in place of the
  drawn board (the author's idea). The app's sidebar folds to the slim rail seen there.
  The author likes this first screen.
- [x] The change to black after it, 29 December: a fade of the whole page looked horrible to the author, so the black now
  rises with a curved edge. Waiting for the verdict.
- [x] Voctan Studio comes before How it works, 29 December (the author's order)
- [x] The industry videos, 29 December: one video at a time in a photo frame, its languages and a button to the next one on
  the picture. The three rows stay. Turned down: one section for all three, a white window around the videos, and videos
  side by side. Waiting for the verdict.
- [x] The industry videos move on by themselves, 30 December: every 8 seconds, or at the end of one that is heard. Turned
  down: a switch on the picture for it, and a language name together with "Original" on one button.
- [ ] The Cookie Policy says `VOCTAN_DUB_PREFS` "(when introduced)" and only names the last-used languages
  (`lib/legal/cookies.ts`). It now also keeps whether the sidebar is folded. The author approves new words before a push.

## Videos on the Solutions page

**The player's languages are clear and off the picture** (the author, 30 December: someone who only knows Hindi could not
tell the scripts apart, and the player looked cluttered). `RoomVideos.tsx`: on the picture only "Next video" and the
"AI-dubbed demo" note. The languages stand in a white bar under it, each in its own script with the English name below
("தமிழ் / Tamil", "Original / Hindi"; English once), the chosen one black like the price switches, the sound button at the
start. Phones: a line "Hearing in Telugu" over a grid of three by two, and a square picture (was 4:5). Turned down: the row
of pills over the bottom of the picture, names in their own scripts only. Checked in Chrome at 1440, 390 and 320 px: no
errors, nothing cut off, no sideways scroll. Not checked in Firefox or Safari.

**Then, same day:** the photos round the players are the quiet grey backdrop of the Studio window above them
(`demo-backdrop`, `demo-grain`, `bg-space`, from `solutions.css`), made from the untoned photos of commit 03ad30c
(`public/rooms/*-wide-colour.jpg`; was purple-toned). The author pointed at the Studio's backdrop after a version in full
colour. The sound button and "Next video" swapped
places: the sound button is a round button at the top left of the picture, "Next video" starts the white bar. The note is
only a round info sign (`ClipNote bare`) that opens on a click or tap, not on hover. The one on Home's Results still says
"AI-dubbed demo". Checked in Chrome at 1440 and 390 px: no errors, no sideways scroll, the note stays shut on hover and
opens on a click.

Status: in progress

**"One upload. Every language."** is Jiya's own section from the home page pull request (#2) since 29 December: the author
picked it over our version of it. The window is as Jiya made it, but for the lecture's place and a sidebar without
sparkle. The three steps beside it are new: the author found Jiya's boxes could be better. Waiting for the verdict.

- **The lecture in its window is not cleared** (the file comes from that pull request). It shows under `npm run dev` only, a
  real build shows a drawing. Set at the top of `components/solutions/StudioDemo.tsx`; the files are in
  `public/dev-preview/studio/`, not in git.
- It counts in credits (1 credit is 1 second in one language, as in the app). The Pricing page counts in dubbed minutes.
- [ ] The author decides if the site should use one of the two words

**Every real clip has a label,** "AI-dubbed demo", with a note behind it: not affiliated with or endorsed by the speaker, who
is credited, and support@voctan.com. The author asked for it on 28 December. It makes the clips less misleading. It is not
permission, so `isCleared` stays false until that is there.

**The industry videos** are five real clips with our dubs: two teachers under Education, three creators under Creators.
The open one plays silently, and the buttons on it play its languages. Gaming shows the drawn arena until its video comes.

- **None of the five is cleared.** They show under `npm run dev` and on the private test link, and a real build shows the
  drawings instead. The files are in `public/dev-preview/rooms/`, which is not in git.
- **To add or change one:** run `node scripts/makeResult.mjs`, then edit `ROOM_VIDEOS` in `lib/industries.ts`.

- [ ] For each of the five industry videos: permission to use the clip, and the speaker's own yes to the dubbed voice. Our
  Trust section promises that yes. Then move the files out of `dev-preview` and set `isCleared: true`.
- [ ] The author adds the esports video
- [ ] The Tamil dub of the podcast is missing: the file sent as Tamil is Hindi again
- [ ] The author confirms we may use the lecture video in the playbook
- [ ] Someone who speaks each language listens to the industry dubs once
- [ ] The author confirms the "Also a fit for" list: news, podcasts, training, public information
- [ ] The author deletes the old mock clips in `public/industries/`, which are not used any more
- [ ] The author deletes `app/lab/`, a test page that is not used any more. It is kept out of git, so it never goes live.

## Header and footer

Status: in progress

- [x] **Phones are tighter** (the author, 31 December: smaller fonts, less room at the sides, fix the footer).
      Under 640 px the titles and leads are smaller (phone values of `--text-hero` … `--text-lead` in `globals.css`;
      reading text stays 15 px), the page margin (`gutter`) is 16 px instead of 20, and the cards that added 24 to
      28 px inside now add 20 (contact form, About features, Pricing estimate and Enterprise, legal cards, closing card;
      the Pricing plan strip follows the new margin). The footer on phones: Voctan, Products and Legal side by side in three
      columns (the author, 31 December), smaller links, headings and gaps, less room above the wordmark, and room at the bottom so the round scroll button does
      not cover the copyright line (tablets too). Checked in Chrome at 320 and 390 px on Home, Solutions, Pricing, About, Contact,
      Privacy and the 404: no sideways scroll, no errors. The dub app uses the same title sizes, so its titles are
      smaller on phones too. About's "Made for classrooms, arenas and studios." is stacked on phones:
      "Made for" (set in by a photo's width, so it stands above "classrooms"), then three lines that each
      start with their photo, left-aligned in a centred block, so the photos
      stand in one column (was centred lines at 9.2% of the width, each photo at a different place).
      Pricing's "Every plan, side by side" on phones: the feature names slide with the plans instead of staying
      pinned (`PlanTable.tsx`; they took half the screen, so a plan and a half showed). Tablets and up keep them pinned. Not checked on a real phone, Firefox or Safari.

- [x] The dark footer with link columns, from the redesign, is back (28 Dec, the author's pick). The closing
      call is a card of its own above it, with one button: joined in one surface, it was too large to take in. The footer has no language strip (the author's call).
- [x] **The wordmark at the end of every page is written in our languages** (the author, 30 December): rows of हिन्दी,
      தமிழ், বাংলা and the other seven names in their own scripts fill the letters of VOCTAN, over a faint white (7%, 14% on
      phones) so the word stays whole. The words grow with the width, never under 7px. Turned down on the way: no white under
      the words (ragged letters), larger words (coarse letters), smaller ones (too fine to read). Checked on `/`, `/contact`,
      `/pricing` and `/privacy` at 1440 and 390 px, and at 1920 and 320: no errors, no sideways scroll.
      Not checked in Firefox or Safari. Waiting for the verdict.
- [x] **It comes alive, made of names like dots** (the author, 30 December, after a reference picture of a word made of dots
      that part around the pointer; the rise from behind a line was bad, and some letters were denser than others).
      `components/site/WordmarkWords.tsx` draws the names on a canvas. Each line of the word is cut where the letter is
      solid, and every solid stretch is filled with names from edge to edge, evenly spaced, so every letter has the same
      density and the names themselves draw the edges (a faint white fills the letters behind them). Arriving, every name
      flies in from some side and lands in its own place (about 1.5 s); it plays again each time the page comes back down.
      Pointing at it, the names near the pointer break away, push outward, grow a little and turn violet, and spring back
      when it moves on; a tap or a sideways drag does the same on a phone. With "reduce motion" it simply stands. Turned
      down on the way: rows of names cut by the letter shape (uneven density), names flying over a word that was already
      there, the widest name at the end of every stretch (Malayalam everywhere), and dubbing the name under the pointer into
      another language (replaced by this). Checked in Chrome at 320, 390, 768, 1280, 1440 and 1920 px on four pages: no
      errors, no sideways scroll. Not checked in Firefox or Safari.
- [x] **A round scroll button in the bottom right corner** of every site page, not in the dub app (the author,
      30 December). `components/site/ScrollButton.tsx`, and `scrollToY` in `SmoothScroll.tsx`, so it scrolls through
      Lenis. Black with the sparkle and a down arrow: one click goes straight to the bottom (the author's choice; it first went one screen at a time). Within 0.6 screens of the end
      it turns round, goes white so it shows on the dark footer, and takes the visitor to the top. Hidden on pages too
      short to scroll. Checked on `/` at 1440 px and `/pricing` at 390 px (down, end, back to top) and that `/dub` has
      none: no errors. Not checked in Firefox or Safari.
- [x] **No pointer effect on the wordmark** (the author, 30 December): the names no longer part round the pointer or
      turn violet, on a computer or a phone. The flight in stays. Checked at 1440 and 390 px: the names arrive, and the
      canvas does not change under the mouse.
- [x] **The wordmark stands still and is filled to its edges** (the author, 30 December: remove the animation, keep the
      text, fill the corners and follow the outline). The names now run in close rows through every part of each letter
      and are cut by the letters' own outline, so the word keeps its exact shape; no flight in. Checked at 1440 and 390
      px on `/contact`: no errors, no sideways scroll.
- [ ] "Request Early Access" in the header opens the visitor's mail app. Send it to `/contact`.
- [ ] "Try Voctan" leads to a login page that new visitors can't pass. Make it a quiet "Log in" link.
- [ ] The year in the footer is typed in as 2026. Make it update by itself before 1 January.
- [x] Add social links to the footer (X, Instagram, LinkedIn, 30 December)
- [ ] The footer says a founder answers. Aditya confirms that this is true, or it is reworded.

Waiting for: the final tagline, the social links, and which products to list.

## A dub's progress in six steps

**The dub page shows few steps, coloured and timed** (the author, 30 December: all the stages were more than anyone
needs; yellow while running, green when done, and how long each took). `components/dub/DubSteps.tsx`, in the Progress
card of `JobView.tsx`: Uploading, Processing (extract, separate, find speech), Transcribing, Translating, Generating voice
(speak, fit), Finishing video (mix, render); only the last three when changes are voiced again. Each is a tile with its
share of the bar, its mark and its time; "Running for" or "Took" over them. Phones: two columns.
- The API sends no times for its stages, so the page times what it sees (a step's start or end, or the step before
  it). A dub opened halfway shows "Done" or "In progress" for steps it did not see. **For the backend:** a start and
  end time per stage in the job (and in the `stage` event) would give exact times after a reload. Not asked there yet.
- Uploading has no time: the upload happens on the form before the dub exists.
- Checked with the sample dub in Chrome at 1440 and 390 px, from the queue to the end: no errors. Not checked in Firefox
  or Safari, nor with a real dub (that costs money).

**The dub app's white cards are plain white** (the author, 30 December: no gradient in the dashboard's white parts).
`.app-frame .card` in `globals.css`; the frame in `AppShell.tsx` carries `app-frame`. The site's own cards keep their
wash. Checked on `/dub` and a dub's page at 1440 px.

**My dubs is a video library** (the author, 31 December: arrange it the way creators sort their videos).
`components/dub/JobList.tsx`: the title and the 30-day line, then four counts (dubs, minutes dubbed, languages ready,
in progress), tabs All / In progress / Ready / Needs attention with their counts (Running and Attention on phones),
a search by title, and a grid of video tiles: a dark picture with the status pill, the length, and an amber edge and
percentage while it runs; under it the title, the date or note, the languages in soft grey square tags (ready ones in bold, the rest faded; no colours or dots: the author,
31 December) and
"1/2 ready".
Three columns on wide screens, two on tablets, one on phones. Still two pages (the list and one dub).
- The picture is a plain dark tile, not a frame of the video: the API gives no thumbnail. **For the backend:** a
  small poster image per job would make the grid look like a creator's library. Not asked there yet.
- Tabs and search work only on the page loaded so far; "Load more" brings more. The counts say "5+" then.
- Checked with the sample dubs in Chrome at 1440 and 390 px: every tab, a search and a search with no match; no errors,
  no sideways scroll. Not checked in Firefox or Safari, nor with a real account.

**The logo moves, as picked in the experiment** (the author, 31 December, from `Projects/voctan-experiment/HANDOFF.md`).
Six pieces, ported as the handoff says; see "The logo moves" in `docs/architecture/overview.md` for the files.
- The dub app opening: VOCTAN traces itself letter by letter and fills (L1d), in place of `LogoLoader`.
- Loading inside a page (My dubs, a dub): the mark stays faint and ink flows through it (L1e).
- A running step: the three bars talk, in amber (L7b), in place of the pinging dot; the step's bar no longer pulses.
  The "Starting your dub" card has them in white, in place of the spinner.
- Busy buttons (sign-in, sign-up and the other auth forms, "Sending" on My account): the O of the wordmark turns
  (L9a), in place of the spinner.
- A search in My dubs with no results: the O drops into a list, looks along each row, finds nothing and lies under it
  (E2), with "No matches" and Clear search. An empty tab shows the same, with "Nothing here" and Show all.
- The 404 (X2), on the light page: see "Page not found".
- The four open choices in the handoff took its suggestions: the 404 as in the sample, amber talk bars, the picture for
  an empty tab, no pulse on the running step.
- Not used any more and not deleted (ask first): `LogoLoader` in `components/site/Logo.tsx`, its `.logo-loader-*`
  styles and `public/brand/voctan-mark-v-left.png` / `-right.png`; `components/site/LostFloor.tsx` and the ghost's
  `.lost-*` styles in `globals.css`.
- Checked in Chrome: each piece moving, at 1440 and 390, on light and charcoal; the 404 falling, going home on hover and
  on keyboard focus, falling again on leaving; reduced motion shows the fallen 404 and the whole mark, still; no
  sideways scroll on the 404 or My dubs at 390. Not checked: Safari and Firefox (the handoff names masks with CSS
  animation, `transform-origin` in SVG units and `:has()` as the risky parts), and the reduced-motion hover on the 404,
  which headless Chrome cannot do (it has no mouse).

**Loading, error and empty have their own pictures** (the author, 31 December: in our theme, something unique).
`components/dub/States.tsx`, styles under "Dub app states" at the end of `globals.css`; all three stand on the pale
rings. Loading: only the logo, drawing itself, with nothing round it
(`LogoLoader` in `components/site/Logo.tsx`; the author, 31 December: just the V and its bars, animated). What
is loading is said to screen readers only. The left stroke
comes down, the right one goes up from its hook, the three bars rise and talk, then it fades back to a faint V and
starts again (2.8 s). The V's two strokes are `public/brand/voctan-mark-v-left.png` and `-right.png`, cut from
`voctan-mark-v.png` on the same canvas. A second motion, "fill" (the V fills from its tip), is there too, not used. Error: the rings are broken at
the same place, like a crack, round a dark disc with an icon; they sway a little. Empty: an empty video frame floats
in the middle, with the language names written round the outer ring, turning slowly. Used for opening the workspace
and the service not answering (`Session.tsx`), My dubs (loading, could not load with "Try again", no dubs yet) and a
dub's page (loading, "Dub not found" with a way back). A failed "Load more" keeps the small red line.
- With reduced motion nothing moves: the whole logo stands still.
- To look at them in development: `/dub/jobs?state=loading`, `?state=error` or `?state=empty` holds that screen on
  My dubs (`JobList.tsx`). A production build ignores it.
- Checked in Chrome at 1440 and 390 px on a preview page (removed after) and on "Dub not found": no errors, no
  sideways scroll. Not checked in Firefox or Safari.

**The sign-in window keeps the pale rings** behind it (option B; the author said "good work" without choosing).

Status: in progress

## Make the site match the product

Status: planned. Owner: Aditya

The API changed on 12 December; some text on the site did not follow.

- [x] The content changes of 29 December (a PDF with 36 points) are on the site: recorded videos only, nine Indian
      languages and English, "soon" on what is not built, permission instead of recorded consent, and new Privacy and
      Terms texts with new PDFs. Where the PDF says "3 to 30 days, by plan" the site says 30 days, because the server
      keeps every file 30 days (points 7, 16, 17, 22, 28). Change them together when files are really kept by plan.
- [ ] Points still open: the name of the Grievance Officer (25, 35), and clips with written permission to replace the
      demo videos on Home and Solutions (4, 12).
- [ ] Not in the PDF, left as it was: the heading of Terms 4(b) still says "Automated 24-Hour Deletion";
      Privacy 05, Terms 4(b) and one answer on Home still talk about saving files, which the app cannot do.
- contact@voctan.com is the address on the site; support@voctan.com is for complaints, in the policies and the notes on
  the clips (the author, 30 December). Both are in `lib/site.ts`.
- [ ] The contact form cannot send: Zoho refuses the login in `.env.local` ("Access Restricted", 30 December), though the
      contact@voctan.com mailbox exists. Until it works, the form offers visitors a ready-made email instead.
- [ ] Before a push: Aditya approves the legal wording and the list of providers with their countries (Privacy 06), and
      a lawyer reads the ElevenLabs line (Terms 4(f)).
- [ ] Editing lines or adding a language still works only for 24 hours after a dub (the worker's limit), while downloads
      work for 30 days. The dub pages should say so where it matters.
- [x] The Subtitles download button on a dub: it shows only on old dubs that have a subtitle file (31 December, see
      "Website changes for the new backend").
- [ ] My dubs stays two pages: the list at `/dub/jobs`, one dub at `/dub/jobs?id=`. A side-by-side list and dub was tried
      and turned down (December 2026).

## About: two cards that translate

**The cards say what they are for** (the author, 30 December: they did not show that anything is translated; plain
words, nothing generic, few voice signs). `components/about/TranslateArt.tsx`, `.about-word` in `about.css`:
- "Hinglish, understood": "Aaj hum gravity ke baare mein seekhenge" (marked HI + EN) on top; under it, in a dark line,
  the same sentence in English, Tamil and Bengali in turn, written word by word, the word for gravity marked in each.
  The microphone is gone.
- "Edit any line": a transcript of three Hindi lines; the English is written under each in turn, then "class" in the
  middle line is picked and becomes "lesson". The "Speak again" button and the pointer are gone.

Both move only while on screen; with "reduce motion" they show the finished state. The phone stage of the first card is
taller, so its two lines can wrap. Checked in Chrome at 1440, 1280, 1024, 390 and 320 px: no errors, no sideways scroll.
Not checked in Firefox or Safari.
- [ ] Someone who reads Tamil and Bengali checks the two gravity sentences, and someone who reads Hindi the three
  transcript lines (new words of mine, not from `lib/languages.ts`).

Status: in progress

## Page not found

**The O falls out of VOCTAN** (31 December, X2 from `Projects/voctan-experiment`). On the light page: the wordmark,
its O falls out, bounces and rolls away, leaving a dashed ring; "Page not found" and one button, Go home. Pointing at Go
home or tabbing to it brings the O back with a click; moving away lets it fall again. With less motion it lies fallen.
Replaces what is described next (the staircase and the ghost).

**A 404 page in our look** (the author, 30 December, after a picture of a 404 page in space, then a ghost).
`app/not-found.tsx`, `components/site/LostFloor.tsx`, and the `.lost-*` styles at the end of `app/globals.css`: a charcoal
card with its sparkle under the header, as the closing card is, so the header and its black wordmark stay on light. Inside,
seven rings step down like a round staircase behind the number, with the language names written into each step as if
carved, turning very slowly. The 0 of "404" is a ghost drawn for the page (white, violet in its folds), floating over its
shadow. Then "This page got lost in translation." and two buttons, "Back to home" and "Contact us". Next gives it the 404
status and keeps it out of search engines; the tab says "Page not found | Voctan". No motion when the visitor asks for
less. Turned down: the whole page dark, which hid the black wordmark in the header; language names in floating capsules.
Checked in Chrome at 1440, 390 and 320 px on a made-up address: status 404, no errors, no sideways scroll. Not checked in
Firefox or Safari.

Status: in progress

## Website changes for the new backend

Status: all three parts done locally on 31 December, not committed. Owner: Aditya. The list came from the backend chat
in three parts: A works with the old and the new API, B needs the new API and worker live, C belongs with sign-up
opening. Aditya asked for all of it at once, so **B and C are in the same working tree as A: don't push B before the new
API is live (the old API refuses a dub with `speakers`), nor C before sign-up opens.**

- [x] **Subtitles are going away.** New dubs have no subtitle file (`srtUrl` is `null`), old ones still do. On a dub
      the two Subtitles buttons and ", with subtitles" show only when there is a file. Subtitles are out of the texts on
      the dub page steps ("Make the video"), the new-dub page, My dubs, the My dubs page description, the home hero and
      the Studio demo on Solutions (its small Subtitles button is gone too).
- [x] **"Try again" on a failed dub** (`retryJob` in `lib/api.ts`). It shows only when the API sends `canRetry`, under
      the line about credits going back. After a retry the page follows the dub's progress again. The failed sample in
      the preview has `canRetry`; pressing it there shows "The dub could not be started again", because the preview
      does not answer that call.
- [x] **How long files are kept** now says "within 30 days at most, depending on your plan" (Free 3 days, Starter and
      Creator 14, Pro 30) in the Privacy summary and its table, the FAQ on Home and the Studio demo; the admin page says
      "as long as the plan says".
- [x] **Privacy policy:** under the providers (06), Google receives the video with its sound to tell who speaks and with
      what emotion, and Modal may receive the sound to separate the voice from the music. Updated date 31 December;
      the privacy PDF is made again (the Terms PDF was put back as it was, its text did not change).
- [x] Part B: "How many people speak?" under the voices on the new-dub form (Auto, 1, 2, 3, 4+; radios, so the arrow
      keys work; sent as `speakers`, nothing for Auto). Pricing: "720p with Voctan watermark" on Free, a Video quality
      row, "First in the queue" no longer Soon. The admin plan panel: the watermark no longer Soon.
- [x] Part C: the Privacy policy names Brevo (sends our emails, France), the sign-in log (180 days, with the IP
      address) as data collected and in the retention table, and the one-way hash of the email address kept after an
      account is deleted, so free credits are given once per person.
- [ ] Part C, held on 31 December because the live API says `canSignUp: false`: the two texts below still say
      private beta (with "For a paid plan, contact us at contact@voctan.com" added on Pricing). Put these in when
      sign-up opens. Drafts: The FAQ
      on Home: "Voctan Studio is open: sign up and start on the Free plan." "When can I subscribe?" on Pricing:
      "Sign-ups are open: make an account and start on the Free plan. For a paid plan, contact us at contact@voctan.com
      and we will set it up for you." (paid plans through contact: the author, 31 December) Also to confirm with the backend: that the hash is of the email address.
- Checked: type check, lint and build pass; a finished, a partly finished and a failed dub at 1440 and 390, with and
  without a subtitle file; the speakers choice at 1440 and 390, by keyboard; the new pricing row. Not checked against
  the real API, on a real phone, or in Firefox and Safari.

## Accounts: sign-up, Google, my account

**The sign-in pages are split in two** (the author, 30 December, after a sign-up page the author liked). From 1024 px up: on
the left a charcoal panel with its sparkle and a soft violet glow, the wordmark, a line for the page ("Get started with
Voctan." on sign-up and the email check, "Welcome back." on sign-in and the password pages) and three steps, "Create your
account", "Upload a video", "Choose the languages", the visitor's own step in white (`AuthStory.tsx`). On the right the
form on the page itself, no box round it, the title centred. Phones show the form alone, with the wordmark over it. Only
the frame changed: the forms, their fields and what they send are as before. Checked in Chrome at 1440, 1024 and 390 px
on sign-up, sign-in and forgot password: no errors, no sideways scroll. Not checked in Firefox or Safari.

Status: built on 30 December, waiting for the author's check. The API part is finished but not live. Owner: Aditya

- **The site works with the API of today:** login, dubs and changing a password. The rest shows by itself when the new API
  is live: "Create an account", "Forgot password?", the Google button, the plan, logging out everywhere and deleting.
- **To see every page** under `npm run dev`, log in with a made-up email: `free@` (a plan that ended, no glossary),
  `google@` (no password), `new@` (email not confirmed), `limit@` (too many tries). More at the top of `lib/preview.ts`.
- Pricing follows the plans in the API since 30 December: Free is 100 credits once (1 min 40 s), Pro 5 languages per video,
  Enterprise "Custom".

After the API is live:

- [ ] Try a real sign-up, a real lost password and a real Google login on voctan.com. None of these is tested yet: the
  sample data and pretend answers are.
- [ ] Change "30 days" to 3, 14 or 30 days by plan in `Faq.tsx`, `StudioDemo.tsx`, Privacy and Terms
- [ ] Privacy and Cookies: Brevo, Google sign-in, the 180-day record, deleting the account, the new cookie. A draft is with
  the author. Then rebuild the PDFs. Privacy and Cookies have to be right **before** sign-up opens.
- [ ] `components/dub/AdminPage.tsx` says "There is no sign-up page: every account starts here."
- [ ] The box on the sign-up page says "Terms of Service" (the API's words), our page is called "Terms of Use". Pick one.

## Plans on the admin page

Status: built on 29 December, waiting for the author's check. Owner: Aditya

On `/dub/admin`, each account has two new panels (`components/dub/admin/PlanPanel.tsx`): **Plan** puts somebody who paid
on a plan, with its credits and end date, and **Permissions** gives or takes every row of the pricing page for one account.

- They stay hidden until the API with plans is live. `npm run dev` shows them with sample data.
- The note for a new tester now says that account's own limits (longest video, days files are kept), not the admin's.
- [x] "Files kept 30 days" on the dub pages comes from the account's own limit (30 December)

## Small repo tasks

- [ ] Rename the 3 code files listed in the Naming section of `docs/standards/standards.md`
- [ ] Make the `dev` branch
- [ ] Decide whether this repo should stay public. If it does, everything in `now/` and `logs/` can be read by anyone.
- [ ] Add testing rules
- [ ] Agreements in our look, 30 December: `docs/agreement-templates/2f-echo-black.png`, drawn by `make.mjs` in the same folder
  (`node docs/agreement-templates/make.mjs 2f`). The folder is not in git, because agreements name clients and this repo is
  public.
  - What the author asked for: the staircase in the corner never touches the text and fades out, a plain place to sign (line,
    name, date), and a black strip at the foot with Voctan, Service Agreement and voctan.com, equal gaps, no dots.
  - Turned down: every kind of box around the place to sign.
  - The sparkle prints as grey dots on a black and white printer: use flat black in the copy for print.
  - Asked, not answered yet: make three PDFs from it (one to send, one for print, one empty for other clients), and delete the
    older designs (`2-staircase`, `2a` to `2e`, `sign-boxes`). Don't delete them without a yes.
  - For a lawyer: the stamp duty in Delhi, and whether a free service is a valid contract.
