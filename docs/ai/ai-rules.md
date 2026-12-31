---
title: AI rules
author: Aditya
owner: Aditya
status: active
updated: 2026-12-28
purpose: How we use Claude and other AI tools on this repo, and what those tools must do.
---

# AI rules


These rules are for everyone who uses an AI tool here, whichever tool it is.

## For people

- **Keep our work local.** Don't let an AI tool put our code, docs or plans online: no artifacts, no shared chats, no online
  docs, sheets or designs. Files on your machine and our GitHub are the only places.
- **Keys go in `.env` files.** Ask the AI to make the file with empty values, then paste the keys in yourself. Don't paste
  them into the chat.
- **An AI tool can read your `.env` files,** and what it reads is sent to the company that runs it. Keep only test keys on
  your machine if you can.
- **Never give it customer data:** videos, voices, emails or accounts.
- **You own what it writes.** Read it before you use it. If you can't explain it, don't open a pull request with it.

## For AI tools

At the start of every chat, before changing anything:

1. Read `docs/README.md` and this file.
2. Read `docs/now/current-work.md`, so you know what is in progress.
3. Read the three newest files in `docs/logs/`, so you know what was just finished.
4. Read `docs/standards/standards.md` and `docs/architecture/overview.md`.
5. Then read only what the task needs. "How much an AI chat should read" in `docs/README.md` says which doc is for what.
   Never read a history doc in full.

While you work:

- **Never commit, push, merge or deploy unless the author tells you to.** A yes for one push is not a yes for the next.
- Never publish anything online. Write files on this machine and answer in the chat.
- Search for existing code and reuse it before writing new code. Follow the structure that is here.
- Change only what was asked for. If you find another problem, say so and leave it.
- Ask before a large rewrite, a new package, or anything that deletes data.
- Other people may have unfinished work in the repo. Run `git status` first, and don't touch or undo their changes.
- Never print the values in `.env` files, and never copy them into code, docs or logs.
- Say plainly what you did, what you did not do, and what you did not check.

When the work changes something:

- Update your section in `docs/now/current-work.md`. When the author says the work is finished, move it to `docs/logs/`.
- Don't make a new doc if the text fits in one that is already here. Ask the author before you add a new `.md` file.
- Update the docs that describe what you changed. This is the last step of every task.

## About this repo

- **This GitHub repo is public.** Never add costs, prices we have not announced, pitch files, keys or customer data.
- Next.js 16, React 19, Tailwind 4, TypeScript. Marketing pages are in `app/` and `components/`; the dub app is under
  `app/dub/`.
- `npm run dev` shows the dub app with sample data. `npm run build` must pass before a pull request.
- Only `main` goes live. Vercel deploys the site from it.

## Where these rules live

This file is the only place for AI rules. `AGENTS.md` and `CLAUDE.md` in the root just point here: AI tools open those two
names by themselves, and never look in `docs/` unless they are told to. The Next.js blocks in `AGENTS.md` are written by
`next dev`, which puts them back if they are removed.

## Ideas

Add prompts and ways of working with AI that helped you as new files in this folder.
