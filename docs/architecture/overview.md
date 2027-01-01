---
title: How the frontend is built
author: Aditya
owner: Aditya
status: active
updated: 2027-01-01
purpose: The parts of this repo, how they connect, and the choices behind them.
---

# How the frontend is built

## Where it sits

```
browser ──► website (Vercel)
   │
   ├──────► API ──► Postgres: accounts, credits, jobs
   │         │ ▲
   │         ▼ │ progress and results
   │        Redis queue ◄──► worker (the pipeline) ──► AI services
   │                              │
   └──────► file storage (S3) ◄───┘
```

This repo is the website. It never talks to the database or the worker. Everything goes through the API, except the videos,
which go straight between the browser and the file storage.

## Two parts in one app

| Part | Pages | What it is |
| --- | --- | --- |
| Marketing site | `/`, `/solutions`, `/pricing`, `/about`, `/contact`, `/privacy`, `/terms`, `/cookies` | Open to everyone |
| Dub app | `/dub` (My dubs; `?id=` opens a dub in the editor), `/dub/glossary`, `/dub/account`, `/dub/admin` | For people with an account. `/dub/jobs` leads to `/dub`, `?id=` and all (`next.config.ts`) |
| Signing in | `/dub/login`, `/dub/signup`, `/dub/verify`, `/dub/forgot`, `/dub/reset` | Open to everyone, hidden from search engines. A new account is confirmed with a 6-digit code typed on the same page (`auth/EnterCode.tsx`, `confirmBy: "code"`; since 1 January 2027); links from older emails still work on `/dub/verify`. From 1024 px up split in two: a charcoal panel with the three steps (`components/dub/auth/AuthStory.tsx`) and the form on the page (`AuthFrame.tsx`, `AuthCard` in `shared.tsx`) |

Every site page has a round button in the bottom right corner (`components/site/ScrollButton.tsx`): straight to the bottom, and near the end, turned round and white, back to the top.

An address that leads nowhere shows `app/not-found.tsx`, in the site's header and footer: on the light page, the O falls
out of VOCTAN, bounces and rolls away, and comes back while Go home is pointed at or focused (`LostPage` in
`components/site/FallingO.tsx`). Next sends it with a 404 status and `noindex`.

The logo moves in four loaders and two states, picked on 31 December in `Projects/voctan-experiment` (its `HANDOFF.md`).
They need the logo as vector pieces: `LogoPieces` (in the root layout) draws them once per page from
`components/site/logoPieces.ts`, and the loaders point at them with `<use href>`. `components/site/LogoMotion.tsx`:
`WordmarkTrace` (the dub app opening), `LogoFlow` (a wait inside a page), `TalkBars` (a running step, the "Starting your
dub" card) and `TurningO` (busy buttons). `components/site/FallingO.tsx`: `LookingO` (No matches in My dubs) and `LostO`
(the 404). Styles under "Logo motion" in `globals.css`; each one stands still and whole with reduced motion.

The dub app has its own frame (`components/dub/AppShell.tsx`), so the site's header and footer don't show there.
Its sidebar folds to a slim rail of icons. The choice is kept in the browser (`VOCTAN_DUB_PREFS`) only if the visitor allows
Functional storage; without that it lasts until a reload.

**My dubs and the editor** (1 January 2027). `/dub` (`components/dub/DubHome.tsx`) is My dubs with a new dub on top
(`CreateBar.tsx`): a slim white bar to drop or choose a video. With a video it opens in two columns: the video,
playable, as tall as the choices; beside it the languages as tick boxes, the voice as two cards (From the video, Studio
voice), speakers and words to keep, then the price and Start. On phones they stack. No tick boxes: the API's own words for both
permissions stand under Start, and pressing it agrees to them; the API stores those words with the dub. A dub that
starts goes to the top of the list. A tile opens `/dub?id=` in the editor (`components/dub/editor/`), a screen of its
own, laid out by the video's shape (the author, 1 January 2027: "landscape (YouTube) or portrait (Insta)", each its own
layout; `isWide` in `Layout.tsx`, wider than 1.2). Both: a bar with "My dubs" (back), the title, Download, Cancel while
it runs, and Delete with a confirmation; the video on the left, the lines on the right in one white panel with the
languages on top (Original and each dub, the name in English too, and "Add a language" as a popover), which pick what the
video plays and which lines show. The video and the timeline share one white card. A tall video (a reel) sits in the
middle of a slim card with room around it, as big as the card's height allows (a size container: it keeps its shape), and
the lines get the rest, in three columns (time, what was said, the dub). A wide video (YouTube) takes what is left beside
a 30rem column of lines, and in the room below its card stands "Now playing" (`NowPlaying` in `Lines.tsx`): the line that
plays in large type in both languages, the next one between lines, and "Change", which goes to its box. The timeline
(`Timeline`) is one quiet row: the time, a thin rail with a slim bar per line (the playing one taller and violet, a line
with a note amber, a saved one not yet voiced darker), the playhead, and buttons to the line before and after; no words
and no ruler. The lines (`Lines.tsx`; loaded by `useLines` in the editor, so the timeline and Now playing use them too)
read like a transcript: no boxes, a hairline between lines (none by the one that plays), the time faint with a play sign on hover, the original small and grey, the
dub as plain text that shows its box only on hover or while typed in (the API's note on a line, `flagReason`, such as
"Spoken 1.3 times faster…", is not shown: the author, 1 January 2027), and small signs
under the time (a violet dot: saved, not voiced; a crossed mic: not spoken); the playing line is tinted. A narrow panel
stacks each line (a container query on the panel). Enter saves (Shift + Enter for a new line, Esc undoes); the foot
always says the next step, "Save N lines" or "Voice N lines" (free). While a dub runs or has failed, its progress stands
where the lines go; what went wrong in a partly ready dub, and its notes, is an amber icon beside the languages (named, for example, "1
language did not finish · 1 note"); pointed at, tapped or opened with Enter, a card under the languages gives the
reasons and "Try again" (the author, 1 January 2027: not over the lines). Changing lines comes with Starter, and it and
adding a language work for 24 hours after a dub (the worker keeps its files that long). The shape comes from the video
(`DubPlayer`'s `onShape`) and is remembered for the visit, so a dub opened again is laid out right at once; the first
time, it starts as wide. With room beside the sidebar (a container query: 48rem for a tall video, 56rem for a wide one)
it is one screen where only the lines scroll (`data-lenis-prevent`, or Lenis takes the wheel); narrower it stacks
(video, timeline, lines) and the page scrolls, with the languages kept on top. The credits are not in the editor's bar:
the sidebar has them. In `npm run dev` the partly ready sample plays `public/dev-preview/wide.mp4` (kept out of git), so
the wide layout can be seen; the others are tall.

**Glossary** (`/dub/glossary`, `components/dub/GlossaryPage.tsx`; back on 1 January 2027, it went with the studio): the
saved words every dub keeps as they are, from `GET/POST/DELETE /glossary`. Your own words (up to 100, a note each) can
be added with Creator and above, and deleted; below Creator the list shows and adding says it comes with Creator. The
words we keep for everyone (`global`) show apart and can't be deleted. Words added on a new dub ("Words to keep") are
saved here by the API too. Under `npm run dev` it has sample words.

## The home page

`app/page.tsx` puts these together, from top to bottom. All are in `components/home/`.

| Section | File | What it shows |
| --- | --- | --- |
| Hero | `Hero.tsx`, `VoicePath.tsx` | The headline changes language every 4 seconds. Around the wheel, on one of the pale rings, a small picture of the headline: a person who speaks Hindi, Voctan, and the same person in three languages. A soft light carries one voice at a time along the curve, and the person it reaches takes the headline's language. On phones the curve sits under the words. As you scroll, the page holds still for less than one screen: the people come together in the logo, the wheel rolls out of its corner, and the logo becomes its centre. The wheel then sets behind Results. |
| Results | `Results.tsx` | One real dub in one large charcoal window that holds the words, the picture and the languages. It has clean, rounded edges on all four sides. Pick a language and the voice changes. Set in `lib/results.ts`. |
| Statement | `Journey.tsx` | "India speaks in many languages…". Holds the page still for less than one screen of scrolling. Behind it, in the top left corner, the same white staircase as on the dub page: both use `.corner-terraces` in `globals.css`, so a change to one changes both. Under it three plain numbers: 10 languages, 1 voice, 100% with consent. Only what is true today goes there. |
| Rooms | `Rooms.tsx`, `RoomScenes.tsx` | "Made for classrooms, arenas and studios." and three big cards, white, black and purple, that lie down on each other as the page scrolls (plain `sticky`, from 1024 px up), over the wheel opened up wide and faint. Each card reads from left to right: the title, the line spoken in Hindi, and that line in three languages. The class hears it in speech bubbles, the arena is one shot behind three windows, the studio is the same reel three times. The photos are `public/rooms/scene-*-2.jpg` (a classroom, an esports team, a creator at a microphone; sent by the author on 1 January 2027). When you change one, give it a new name, or people keep seeing the old copy. |
| Trust | `Trust.tsx` | On the left the title, the intro, the three rules and the link. Each rule lies on a pale level of the page that comes in from the left edge (`.page-level`); the middle one reaches further out. The whole wheel rides with the section on the right, and is pale behind the rules on phones and tablets. |
| Questions | `Faq.tsx` | |
| Closing call and footer | `components/site/Footer.tsx` | Two parts: a charcoal card with the closing call, then a charcoal footer with round shoulders. At the bottom the wordmark from edge to edge, written in our languages: the ten language names in their own scripts, drawn once on a canvas in close rows that fill the letters completely and are cut by the letters' own outline, corners included (`WordmarkWords.tsx`), over a faint white in the shape of the letters. It stands still: no flight in, no pointer effect (the author's choice) |

## The Solutions page

`app/solutions/page.tsx`: what it looks like, how it works, which product, and who it is for. All parts are in
`components/solutions/`, and the CSS for this page only is in `solutions.css`. The old addresses `/usage` and
`/industries` lead here.

| Section | File | What it shows |
| --- | --- | --- |
| Top | `PageHero.tsx` | "One voice. Every room." over two tilted screens: a finished dub from the real app in front, the first screen of the home page behind. The back one shows its left edge and its header, and slides out once, on load. They are photos in `public/app/`, both 2000 x 1344: the dub at 1280 x 860 with the sidebar folded, made from the sample data with a neutral title and our classroom photo, and the home page at 1600 x 1075. Take them again when the app or the home hero changes, and never show a customer's or another person's video. |
| Voctan Studio | `StudioDemo.tsx` | "One upload. Every language.", from Jiya's home page (pull request 2): on the left three steps on a curve that fills as the dub moves on (a click goes to a step), and on the right the app in a browser window over a grey photo, where a pointer makes a dub again and again. Drawn in code, not a recording. The stages and the credit sum come from `lib/dub.ts`. The wheel steps aside for it. |
| How it works | `HowItWorks.tsx` | "From one voice to ten.", drawn: on desktop the sentence that goes in stands left of the wheel in Hindi, with its English under it, and steps back while it is translated and spoken; ten lines leave the wheel, one to each language (downwards on phones, where nothing stands above the wheel). The wavy voice line (`VoiceLine.tsx`, now unused) was turned down on 31 December. Under it the four steps stand on a curve that follows the wheel, with numbered dots like those of Voctan Studio above; on phones the curve runs down. It plays once when the wheel comes into view and rests on the whole picture; pointing at a step, or pressing it, shows its part. **It is one screen and does not hold the page.** The charcoal rises from below with a curved edge and leaves with a curve too, so the page never turns grey (`components/motion/PageTone.tsx`). On phones and tablets the charcoal is a block laid over the section, and while the wheel sits in its seat its frame is laid on the page, so the page carries both: moved by script on every scroll step they trailed a finger's scroll on real phones and the section jittered (1 January 2027). The wheel sits exactly on the empty square marked `data-ring-seat`, and its centre swaps black and white with each step. |
| Products | `Products.tsx`, `ProductScenes.tsx` | The three voice bars of our logo, one per product. Point at one, or press it, and it opens: on the left what it is, in one sentence and three points, and on the right one picture of what it does. Studio: a creator at a studio screen (`studio-2.jpg`), the photo alone. Streamers: a match streamed to a TV with a language menu (`stream-2.jpg`), the photo alone (the author, 1 January 2027: nothing drawn over these two). Live: a match on air with a language menu (`stadium.jpg`, Unsplash). Studio's and Streamers' photos came from the author on 1 January 2027. Words in `lib/products.ts`, photos in `public/products/`. |
| Industries | `Industries.tsx`, `RoomVideos.tsx` | Education, Gaming, Creators, left and right in turn. Each shows one real dubbed video, framed by a photo of its room as a quiet grey backdrop, like the Studio window's (`public/rooms/*-wide-colour.jpg`). On the picture: the sound button and the note's round info sign, which opens on a click. Under it, a white bar: "Next video" when there are more (the next takes over by itself after 8 seconds, or at the end of one that is heard) and the languages, each in its own script with the English name below, where the speaker's own is just called "Original", as on Home; another language takes over mid-sentence, as in the Results on Home. Gaming has an F1 race and a World Cup match (real TV footage, 1 January 2027). A group with no video we may show gets its drawing from `components/art/rooms.tsx`, without languages. Then "Also a fit for". Set in `lib/industries.ts`. |

## The Pricing page

`app/pricing/page.tsx`. All parts are in `components/pricing/`, and the plans, the table and the questions are in
`lib/pricing.ts`. Nothing can be bought here: the buttons go to `/contact`. A feature that is not built yet has `isSoon` and
shows "Soon".

| Section | File | What it shows |
| --- | --- | --- |
| Plans | `Pricing.tsx`, `Enterprise.tsx` | The title and the switches in the middle, with the lower edge of the wheel over them. Four plans, by month or year, in rupees or dollars, and Enterprise as a wide card under them. **No price for Enterprise:** the author wants the details only. |
| Compare | `PlanTable.tsx` | Every plan against every feature, always open, under a black header. On desktop the names and prices stay in sight. |
| Which plan fits | `Estimate.tsx` | Three sliders. The wheel shows the dubbed minutes in its centre and lights one name for each language. |
| Questions | `components/ui/Questions.tsx` | About paying. The home page uses the same list. |

Every card on this page is built the same way: a flat grey shell (`.plan-shell` in `pricing.css`) with a white panel in it.
The panel has the name, the price and the button; what you get stands under it with round ticks (`Tick.tsx`). Our pick is
black with a violet panel and stands taller. No pictures on the cards: a drawn person and a small wheel were both turned
down. The layout comes from four examples the author sent on 29 December.

## The About page

`app/about/page.tsx`. All parts are in `components/about/`.

| Section | File | What it shows |
| --- | --- | --- |
| Opening | `Opening.tsx` | "Say it once. Be understood." and one sentence, over "Welcome to today's class." in all ten languages on ten curved lines (`lib/languages.ts`). |
| Features | `Features.tsx` | One dark shape with a white card set into its corner, and three more below. The dark shape has the curved lines. The other four are white with a clear edge and a grey stage; the colour is only on the small pieces of the product that stand on it (`FeatureArt.tsx`), and on the classroom photo, which is in full colour. No gradients in them (the author's choice). Two of them show a sentence being translated, word by word, while on screen (`TranslateArt.tsx`): "Hinglish, understood" says a Hindi-and-English sentence again in English, Tamil and Bengali, and "Edit any line" writes the English under each Hindi line of a transcript, then changes one word. |
| Industries | `UseCases.tsx` | One centred sentence, "Made for classrooms, arenas and studios.", with a small colour photo beside each word (`public/rooms/word-*.jpg`), and a button to the videos on the Solutions page. |
| Founders | `Founders.tsx` | One quiet line, "Founded by" and the names, each with the LinkedIn sign, between two purple speech marks (the author wants no more than this). Phones show first names. Set in `lib/founders.ts`: a name is a link once there is a `linkedin` address. |

Apart from the Features cards, the page is type on the page's own background, and there is no wheel (the author's choice).

**The drawings** are shared by all pages and live in `components/art/`: the speaker figure, the voice bars, the letter "a" in
ten scripts (`art.tsx`), and the three rooms (`rooms.tsx`).

**The wheel** (`components/motion/VoiceRing.tsx`) is one object that travels down the whole page. Each section says where
it wants the wheel with `data-ring`, and `data-ring-m` on phones. The syntax is at the top of that file. It is
heavy, so it writes its turn and fades straight onto the parts that use them (never as variables the whole wheel
inherits), and its 120 bars are one path.

**Clips of other people** carry a label, "AI-dubbed demo", that opens a note: who to credit, that they are not affiliated
with us, and where to write (`components/ui/ClipNote.tsx`). Give every new clip a `credit`.

**The pale rings** behind the hero and Results are `.echo-rings` in `globals.css`, placed in `app/page.tsx`. They and the
hero's curve (`.voice-path`) share the wheel's centre and size, which repeat the hero's wheel pose. Change both together.
While the hero holds, both follow the wheel itself (`onRingMove` in `components/motion/ringBus.ts`); where it goes is `hold` in
`Hero.tsx`, and Results starts from the same place.

**Text and cards appearing** is `components/motion/Reveals.tsx`: put `data-reveal`, `data-lines` or `data-count` on an
element. `data-quick` on a parent makes it about twice as fast.

## Folders

| Folder | What's in it |
| --- | --- |
| `app/` | One folder per page. The folder name is the page's URL. |
| `components/` | Everything on the pages, grouped by area |
| `lib/` | Helpers, page content, and the link to the API |
| `lib/legal/` | The text of the policy pages. After a change to Privacy or Terms, run `node scripts/makeLegalPdfs.mjs` to make their PDFs again |
| `public/` | Images, fonts and PDFs that anyone can open |
| `scripts/` | Small tools you run by hand. `makeFlags.mjs` makes `public/flags.svg`, the flags of the phone's country list, from `lib/dialCodes.ts` |

## How the dub app gets its data

- `lib/api.ts` makes every call to the API and turns every failure into an `ApiError`.
- Login is a cookie that the page cannot read. Every call sends it.
- The sign-in pages ask the API what it offers (`GET /auth/options`). An API without that answers 404, and then only the
  plain login shows. The same goes for plans: without `plan` in `GET /me`, the account page shows only what works.
- The token of an emailed link stands after `#`. The page keeps it in memory, takes it out of the address bar, and uses it
  only when the person presses the button, because it works once.
- What the sign-in pages share (card, fields, Google button, "Check your inbox" for Forgot password) is `components/dub/auth/shared.tsx`.
- In the dub app the white cards are plain white (`.app-frame .card`); on the site they keep their pale wash.
- Progress arrives as a live stream, one way, from the API to the page. A dub's page shows it as six steps made of the
  pipeline's stages (`components/dub/DubSteps.tsx`): Uploading, Processing, Transcribing, Translating, Generating voice,
  Finishing video, yellow while running and green when done, each with its time. The API sends no stage times, so the
  page times what it sees itself, and forgets it when the tab closes.
- My dubs (`components/dub/JobList.tsx`) is a video library: four counts, tabs by state, a title search and a grid
  of video tiles. Tabs and search filter the dubs already loaded; the API has no thumbnails, so the pictures are dark.
- Lines: `GET /jobs/:id/segments?lang=`, `PATCH /jobs/:id/translations/:tid` to save one, `POST /jobs/:id/render` to
  voice the changed ones again or to add a language.
- Loading, error and empty states in the dub app share `components/dub/States.tsx` (pale rings; see current-work.md). Loading
  is the logo alone: VOCTAN tracing itself while the app opens, the mark with ink flowing through it inside a page
  (`components/site/LogoMotion.tsx`). A search with no results, or an empty tab, shows the O looking through a list
  (`NoMatches`).
- A video goes straight from the browser to storage, with a link the API signs.
- In `npm run dev`, `lib/preview.ts` answers with sample data. A real build leaves it out.

The API itself is described in the `voctan-main-backend` repo, in `docs/api/api.md`.

## What the look has settled on

The author's rules for the look (28 December 2026). They decide every design question:

1. **Few things.** Don't add several things at once. Each extra element confuses visitors.
2. **Three colours:** white, black and purple.
3. **The wheel is the one highlight** in the background. It stands for the site, so nothing else competes with it.
4. **Curves only,** no sharp or cut corners. Stepped curves are the `Steps` component. When one rounded box sits in another,
   the inner radius is the outer radius minus the border and the gap, and never less than half the outer one.
5. **Sparkle on black, with one exception:** buttons and all dark surfaces (`.charcoal`). White surfaces are smooth (`.card`),
   except the three pale levels of the Trust section, which carry our sparkle in violet (`--graphite-light`: the same three
   layers as `--graphite`, the author, 30 December).
   The one main action of a place is cut in two like the O of our logo: the label, and a deep purple end (`violet-600`)
   with the three voice bars in white. Every other button is one plain piece. All of them come from `components/ui/Button.tsx`.
6. **Empty space** around everything.
7. **One site, not layers.** Nothing should look pasted on top of something else.

The author also decided these by trying the alternatives. Don't bring back what was turned down unless asked.

| Settled | Turned down |
| --- | --- |
| Smooth light cards, white to pale periwinkle: the `.card` class. Only the Trust levels have our sparkle in violet, made like the black one (`--graphite-light`) | Sparkle or grain on other light cards; on the Trust levels a grain that greys the white, a dusty one, or flecks alone; black cards, a mix |
| Dark surfaces are a textured charcoal: the `.charcoal` class | Flat black |
| Buttons without shine or shadow, the main one cut like the O of the logo, its end deep violet with white bars. The chosen side of a switch (Monthly/Yearly, ₹/$) is black like it | An arrow in a white circle ("the most generic thing"), a glossy pill with loose bars, a play icon in a grey circle; a light violet end with dark bars ("contrast is horrible"); a white pill as the chosen side of a switch |
| Our own letters, Voctan Display (`npm run font`): the O is cut, the zero is whole, the S ends level, pairs such as A and Y stand closer, and pairs that touched, such as N and T, stand apart (`scripts/font/pairSpacing.mjs`) | A cut zero, an S with slanted ends, letters that touch |
| Our own dropdown (`components/ui/Select.tsx`) and round violet scrollbars. The phone's country code shows the flag and "+91", each country in the list with its flag (pictures, so Windows shows them too) | The browser's own; emoji flags; "IN +91" in letters |
| The Contact page as first made: the words with four dark-tile rows (mail, X, Instagram, LinkedIn), and the full form in a plain white card that shows every question at once, the languages as a list with round tick boxes. No wheel there: the words stand on the home statement's white staircase in the top-left corner, sized so no edge crosses them (30 December) | The wheel and the lavender wash behind the page; the staircase behind the form, pale rings, or white levels behind each block of words; a gradient on the form card; questions folded behind an "optional" link; a layout after a reference picture with the rows at the bottom and a flat violet panel; the form on a white level with fields as single lines; a large dark card with white buttons beside it |
| Dark footer with link columns, and a separate closing card above it. Its wordmark is made of the language names (30 December) | The two joined in one surface (too large to take in), a language strip or a line on top of the footer |
| Small round stops on a curve around the wheel in the hero: the same person, with a language name under each | Two large speakers with captions ("too much"), small icons and letters ("doesn't represent anything"), a fan of fine lines with square tiles, moving sound bars, a thin voice line with a sentence, a video player |
| Pale rings behind the hero and Results that are barely there | The same rings with a clear edge |
| Our rules as words on pale levels of the page, which come in from the left edge, with the whole wheel on the right (30 December) | One light card or three cards beside the whole wheel; floating cards with coloured edges, icons, ticks and a small drawing ("horrible"); large plain text with half the wheel ("too simple and plain"); a dark panel with one voice line through it ("too much"); their title as three stacked lines, or with "Your" in grey; one shape cut in three, with the title's lines in it ("this was better just before"); the rules on a curve around the wheel, with a big "30" in it ("looks terrible") |
| A real dub in one window that holds the words, the picture and the languages | Words straight on the page beside a framed video, blur, haze or dots under the picture, a small player under a heading, a band with cut corners, sound meters, a glow, a card per language |
| The real app in a window, drawn live in code, with three steps in words beside it | A made-up dashboard with rows of voice, a screen recording of the app |
| The dub page's white staircase behind the home statement: six close levels, solid white in the corner | A version of its own, with wider, paler steps; the right corner, where it covers the wheel; its edge running through the words |
| Four calm tiles with a short line and one small sign each | Large drawings on tilted cards joined by a dotted road (childish), long texts, a colour per step |
| Brisk motion. A section is ready when you reach it. | Long holds, slow videos |
| The wheel stays behind or beside the content, never over it | A large wheel in every section |
| Lots of empty space, a wide content column, slightly small sizes | The denser, larger layout from before 28 December |
| The current layout | A full redesign with 3D objects, and test layouts modelled on other dubbing sites (December 2026) |

- **Size of everything:** one number, the root `font-size` in `app/globals.css` (90% on desktop, 95% on phones). So write
  sizes in rem, not px.
- **Every change must work** on a phone (390 px), a laptop (1280 and 1440 px) and a large screen (1920 px), and with
  "reduce motion" switched on.

## Choices we made

| Choice | Why |
| --- | --- |
| One app for the site and the dub app | One login domain, one design, one deploy |
| The browser calls the API directly | The site and the API share the `voctan.com` domain, so the login cookie works without a go-between |
| Smooth scrolling with Lenis and GSAP | The home page should feel like one continuous movement |
| All colours and sizes in `app/globals.css` | One place to change the look |
| `www.voctan.com` is the main address | Search engines need one address. The others redirect to it. |

Add new choices to this table, or as a new file in this folder if they need more room.
