---
title: Getting started
author: Aditya
owner: Aditya
status: active
updated: 2026-12-26
purpose: Set up the website on your machine and make your first change.
---

# Getting started


## You need

- Node 20.9 or newer
- Git, and access to this repo

## Set up

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). The site works without filling in `.env.local`. Only the contact form needs
it, to send email. Ask the lead if you have to work on that form.

## The dub app

Under `npm run dev`, `/dub` shows **sample data**: you are signed in as an admin and nothing is real. You need no account and
no backend.

To use the real API on your machine:

1. Start the backend. Its guide is in the `voctan-main-backend` repo.
2. Put `NEXT_PUBLIC_DUB_PREVIEW=off` in `.env.local`, and restart `npm run dev`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work |
| `npm run build` | Builds the real site. It must pass before a pull request. |
| `npm run start` | Runs the built site |
| `npm run lint` | Looks for common mistakes |

## Your first change

1. Read `docs/architecture/overview.md`, then `docs/standards/standards.md`.
2. Look in `docs/now/` to see what others are working on.
3. Make a branch: `feat/yourname-topic`.
4. Add a section for your work to `docs/now/current-work.md`.
5. Open a pull request. The steps are in `docs/standards/standards.md`.
