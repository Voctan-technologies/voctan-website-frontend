---
title: How to use the docs folder
author: Aditya
owner: Aditya
status: active
updated: 2026-12-28
purpose: Where everything is in docs/, and what to read first.
---

# How to use the docs folder

This repo holds the Voctan website and the dub app. Lead: **Aditya**.

The three Voctan repos use the same folders, so once you know one, you know them all.

## Voctan in one minute

Voctan dubs a video into Indian languages in the speaker's own voice, and keeps the music and background sound. Its old
name was Bharat Dub, which you still meet in old code and docs.

| Repo | What it does | Where it runs |
| --- | --- | --- |
| `voctan-website-frontend` (this one) | The website and the dub app | Vercel, `www.voctan.com` |
| `voctan-main-backend` | The API: accounts, credits, jobs, files | Our server, `api.voctan.com` |
| `voctan-dubbed-pipeline` | The worker that makes the dubs | The same server |

On the author's laptop the folders are named `voctan_frontend`, `voctan_backend` and `voctan-dubbed-pipeline`, side by side.
This repo is public. The other two are private.

- **Works today:** upload a video of up to 5 minutes, dub it into up to 5 of 10 languages, watch the progress, download.
- **Private beta:** nobody can sign up. An admin makes each account and adds its credits.
- **Not built:** payments, saved voices, and the screens for editing lines. Streamer and Live are marked "Coming soon" on
  the site.
- **Credits:** 1 credit is 1 second of video in 1 language.

## What each folder is for

| Folder | What's in it |
| --- | --- |
| `now/` | Work in progress. One file, `current-work.md`, with a section for each piece of work. |
| `logs/` | Finished work, oldest first, and whether it is live. |
| `standards/` | Two files: `getting-started.md` to set up the repo, and `standards.md` with all the rules. |
| `ai/` | How we use AI tools, and the rules they follow. |
| `architecture/` | How this repo is built, and why. |
| `brand/` | The brand kit PDF: logo, colours, type, voice and how to use them. |
| `Voctan Presentation Style Guide.pdf` | Colours, type and layout rules for anything with our name on it. |

## What to read first

1. `standards/getting-started.md`, to get the repo running.
2. `architecture/overview.md`, to see how it fits together.
3. `standards/standards.md`, before you write code.
4. `now/`, to see what people are working on.

## How much an AI chat should read

Too little gives wrong answers. Too much buries the useful part. So there are three levels:

1. **Always, in every new chat:** `AGENTS.md`, this file, `ai/ai-rules.md`, `now/`, the three newest files in `logs/`,
   `standards/standards.md` and `architecture/overview.md`. Together about 5,500 words.
2. **Only what the task needs:** pick from the table below, and leave the rest.
3. **History, never in full:** `voctan-master.md` in the API repo. Search for the section you need, and check
   its facts in a newer doc or in the code.

| Working on | Read |
| --- | --- |
| The API: endpoints, errors, the flow of a dub | `docs/api/api.md` in the API repo |
| The admin screens | `docs/api/admin.md` in the API repo |
| Plans and prices | `docs/business/pricing-model.md` in the API repo. Don't copy costs here: this repo is public. |
| The home page: sections, the wheel, animation | `architecture/overview.md`, "The home page" and "What the look has settled on" |
| Look, colours, type | `app/globals.css`, then the two brand PDFs |
| Putting the site live | "Before a push" in `standards/standards.md` |
| Work that spans the repos: costs, keys, launch | `docs/now/current-work.md` in the API repo |

- If two docs disagree, the one with the newer `updated` date wins. If a doc and the code disagree, the code shows what
  really happens. Tell the author in both cases.
- A log says what was true on the date in its name, and is not changed later. `now/current-work.md` is newer.
- Keep level 1 under 6,000 words. When it grows, move finished work from `now/` to `logs/` and shorten what is left.

## How work moves

1. Starting something? Add a section to `now/current-work.md`.
2. Keep it up to date while you work.
3. Finished? Move the section to a file in `logs/` with the date in front, such as `logs/2026-12-26-footer-header.md`,
   and write what came out of it. For small tasks, just delete the line.

The format for these files is in `standards/standards.md`.

**Keep the number of files low.** Add to a doc that is already here. Make a new file or folder only when nothing fits, and
list new folders here.
