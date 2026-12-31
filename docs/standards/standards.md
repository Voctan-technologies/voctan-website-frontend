---
title: Standards
author: Aditya
owner: Aditya
status: active
updated: 2026-12-28
purpose: The rules for working in this repo, all in one place.
---

# Standards

New here? Set up the repo first with [getting-started.md](getting-started.md).

## What's in this doc

- [Writing code](#writing-code)
- [Naming](#naming)
- [Git and pull requests](#git-and-pull-requests)
- [Writing docs](#writing-docs)
- [Working together](#working-together)

## Writing code

### Reuse first

Before you build something, search the repo for something that already does it. Use it, or extend it. Build a new one only
when nothing fits, and put it where others will find it.

Follow the structure that is here. If you think it should change, talk to the lead first.

### Basics

- Keys and passwords live in `.env` files, never in code.
- Never put a secret in the frontend. Anyone can read what the browser gets, including every `NEXT_PUBLIC_` env var.
- `npm run build` must pass before a pull request.
- Follow the [naming rules](#naming) below.

More detailed code rules will be added later.

### Where things go

| You are adding | Put it in |
| --- | --- |
| A page | `app/<page-url>/page.tsx` |
| A part of one page | `components/<area>/`, such as `components/home/` |
| Something several areas use | `components/ui/` |
| The header, footer or cookie banner | `components/site/` |
| Scrolling and animation | `components/motion/` |
| Helpers, data and API calls | `lib/` |

### New packages

Say it in the pull request: its name, why we need it, the size it adds and what else you looked at.

Anything that adds more than about **20 KB** needs a yes from the lead first. Check the size on [bundlephobia.com](https://bundlephobia.com).

## Naming

### The short version

| Style | Use it for | Example |
| --- | --- | --- |
| PascalCase | Components, component files, types, classes | `DubPlayer.tsx`, `WorkerEvent` |
| camelCase | All other code files, variables, functions, hooks, JSON keys | `apiError.ts`, `userId`, `scrollToHash()` |
| kebab-case | Folders, page URLs, branches, docs, CSS (never code files) | `how-it-works/`, `btn-charcoal` |
| SCREAMING_SNAKE_CASE | Env vars, fixed limits | `NEXT_PUBLIC_API_URL`, `MAX_FILE_MB` |

### Files and folders

| What | Style | Example |
| --- | --- | --- |
| Component file (`.tsx`) | PascalCase, same name as the component | `Footer.tsx` |
| Hook file (`.ts`) | camelCase, same name as the hook | `useAudioPlayer.ts` |
| Next.js special file | Lowercase, set by Next.js | `page.tsx`, `layout.tsx` |
| Several small components in one file (`.tsx`) | camelCase, because no single component names it | `shared.tsx` |
| Any other code file (`.ts`, `.mjs`) | camelCase | `apiError.ts`, `checkSmtp.mjs` |
| Tool config file | The name the tool asks for | `next.config.ts`, `package.json` |
| Image, PDF or other file in `public/` | kebab-case, no spaces, because it becomes a URL | `voctan-mark.png` |
| Folder | kebab-case | `shared-utils/` |
| Folder inside `app/` | kebab-case, because it becomes the page URL | `how-it-works/` |
| Docs file | kebab-case, except `README.md`, `CLAUDE.md` and `AGENTS.md` | `run-locally.md` |

Use `.tsx` only when the file contains JSX, such as `<Footer />`. Use `.ts` for everything else.

### Names inside the code

| What | Rule | Example | Avoid |
| --- | --- | --- | --- |
| Variable | camelCase | `selectedLang` | `selected_lang` |
| True/false | Starts with `is`, `has`, `can` or `should` | `hasOutput` | `outputFlag` |
| List | Plural | `jobs` | `jobList` |
| Number with a unit | Unit at the end | `durationS`, `sizeBytes` | `duration` |
| Fixed limit or version | SCREAMING_SNAKE_CASE | `MAX_FILE_MB` | `maxFileMb` |
| Function | Starts with a verb | `formatDate()` | `dateStuff()` |
| Type | PascalCase noun, no `I` in front | `UserSession` | `IUserSession` |
| Component | PascalCase noun | `DubPlayer` | `RenderPlayer` |
| Component props | Component name + `Props` | `DubPlayerProps` | `IProps` |
| Hook | Starts with `use` | `useAudioPlayer()` | `audioPlayerHook()` |
| State | `name` and `setName` | `[open, setOpen]` | `[open, changeIt]` |
| Event function | Starts with `handle` | `handleSubmit()` | `submitFunc()` |
| Prop that receives an event function | Starts with `on` | `onPick` | `pickCallback` |
| CSS class or variable | kebab-case | `btn-charcoal` | `btnCharcoal` |

True/false state can skip the `is`: `open` and `setOpen` is fine.

For every name:

- Use full words: `message`, not `msg`. Common short forms are fine: `id`, `url`, `api`.
- Write short forms like normal words: `userId` and `apiUrl`, not `userID` or `APIUrl`.
- Use one word per idea. If it is a `job` in one place, don't call it a `task` in another.

### Names shared with the backend and pipeline

| What | Style | Example |
| --- | --- | --- |
| Repo | kebab-case | `voctan-main-backend` |
| Git branch | `type/name-topic` | `feat/aditya-footer`, `fix/aditya-login` |
| JSON key | camelCase | `{ "jobId": "123" }` |
| Env var | SCREAMING_SNAKE_CASE | `DATABASE_URL` |
| SQL table and column | snake_case | `saved_voices`, `user_id` |
| Backend file | kebab-case | `rate-limit.ts` |
| Python file, variable, function | snake_case | `audio_utils.py`, `create_job()` |

An env var that starts with `NEXT_PUBLIC_` can be read by anyone in the browser. Never put a secret in one.

### Renaming old code

These rules are for new code, and for old code you are already editing. Don't rename working code only to match.

Files still to rename:

- `lib/api-error.ts` to `lib/apiError.ts`
- `scripts/check-smtp.mjs` to `scripts/checkSmtp.mjs`
- `scripts/font/build-voctan-display.mjs` to `scripts/font/buildVoctanDisplay.mjs`

## Git and pull requests

### Branches

| Branch | What it's for | Who changes it |
| --- | --- | --- |
| `main` | What is live | The lead, from `dev` |
| `dev` | Finished work, waiting to go live | The lead, by merging pull requests |
| `feat/name-topic` | A new feature: `feat/aditya-saved-voices` | You |
| `fix/name-topic` | A fix: `fix/aditya-login` | You |
| `docs/name-topic` | Only docs: `docs/aditya-setup-guide` | You |

This repo has only `main` today. The lead creates `dev` before the first pull request.

Pushing to `main` puts the site live straight away, because Vercel deploys from it.

### The steps

1. Start your branch from the newest `dev`.
2. Do one piece of work on it.
3. Open a pull request into `dev`.
4. The lead (Aditya) reviews and merges it.
5. The lead merges `dev` into `main` when it goes live, and notes it in `docs/logs/`. Only `main` is ever deployed.

### Commits

- Keep them small, and say what changed in one short line: `Fix login on Safari`.
- Never commit keys, passwords or `.env` files.
- AI tools commit or push only when the author tells them to. See `../ai/ai-rules.md`.

### Before a push

`npm run dev` skips the login and shows sample data. A real build must not. So before every push to `main`:

1. `npm run lint` and `npm run build` must pass.
2. This must print **nothing**:

   ```bash
   grep -rlE "preview@voctan\.local|Sample data, dev only|previewApi|localhost:8080" .next/static
   ```

3. This must print at least one file: `grep -rl "api\.voctan\.com" .next/static`
4. Read the list of files you are about to push. This repo is public: no pitch files, costs, keys or customer data.
5. Ask the author about any file that `docs/now/current-work.md` calls unfinished: push it, or leave it out?

### Pull requests

Keep it short, but include everything the reviewer needs. GitHub fills in this list for you:

- What changed, and why
- How you checked it
- Screenshots, if something on screen changed
- New packages, and the size they add
- Docs you updated

One pull request does one thing. If it does two, split it.

## Writing docs

### Every doc starts like this

```markdown
---
title: Git and pull requests
author: Aditya            # who wrote it
owner: Aditya             # who keeps it up to date
status: active            # draft, active or outdated
updated: 2026-12-26
purpose: How we branch, commit and get code reviewed.
---
```

If the doc is longer than about one screen, add a short list of what's in it under the title.

### Rules

- Few files. Add to a doc that is already here, and make a new one only when nothing fits.
- Keep it short.
- File names are kebab-case: `run-locally.md`.
- If your code changes how something works, update the doc in the same pull request.
- If a doc is no longer true and nobody can fix it now, set its status to `outdated`.
- Never put keys, passwords or customer data in a doc.

### Work in progress: `now/`

All work in progress is in one file, `now/current-work.md`. Each piece of work gets a section:

```markdown
## Saved voices

Status: in progress. Owner: Aditya

What we want, in one or two lines.

- [ ] First step
```

Give a piece of work its own file only when its section gets too long to read easily.

### Finished work: `logs/`

Move the section from `now/current-work.md` to a file in `logs/`, with the finish date in front of its name, and add the part
below. For small tasks, just delete the line.

```markdown
## Outcome

- What changed:
- Commit or pull request:
- Live: yes or no, and since when
- Left over:
```

Don't edit old logs. If something changes later, write a new one.

### Decisions

When we choose one way over another, write it in `architecture/`: what we chose, why, and what we turned down.

## Working together

### Ownership

- The lead of this repo is **Aditya**. The lead reviews and merges.
- You own the code you write. You fix its bugs and keep its docs up to date.
- Want to change something another person is working on? Check `docs/now/` and ask them first.

### When you're stuck

1. Try to solve it yourself: read the docs, search the code, ask an AI tool.
2. Still stuck? Ask in the group. Say what you want to do, what you tried and what happened.
3. Then ask your mentor.

### Messages

Ask work questions in the group, not in personal messages. Everyone sees the answer, and nobody has to ask it twice.

### Daily standup, 11:00 am

1. **Today's goal:** the one main thing the team must finish today.
2. **Updates from everyone:** what I finished yesterday, what I'm doing today, where I'm stuck.
3. **Blockers:** each one gets a person who will solve it.
4. **Final check:** is everyone clear on their task?

- Join on time, and know your update before the call.
- Be specific: "finished the login page, testing it today", not "worked on the frontend".
- Long discussions happen after the standup, with only the people who need them.
- Can't join? Post your update in the group before 11.
