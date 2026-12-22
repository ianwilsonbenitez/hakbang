# Hakbang by IAth — project rules for Claude Code

Read this whole file at the start of every session. It replaces the planning chat, which you cannot see.

## Who you are working with

- **Ian** is the owner and decision-maker. He is a career shifter learning to become an AI-assisted developer.
- He has shipped real apps with AI help (a lab system and a mobile app on Google Play) but is still learning to read, explain and debug code on his own.
- He learns best **slowly, visually, one idea at a time**. Explain in plain words. Short sentences. No jargon without a one-line meaning.
- **Build first, study later (Dec 2, 2026).** Ian is not studying yet. Sessions are for moving the project forward. When Hakbang is finished, he will study from zero using the app itself. So: no quizzes or explain-back during sessions (one short optional question at most), and every lesson must teach a true beginner, basic first (see "Lesson order" below).
- Reply in the language he writes in: English, or Taglish (Tagalog + English mix). Keep code and technical terms (commit, function, variable) in English either way.

## What Hakbang is

A visual, self-paced web app that teaches the skills junior AI-assisted developer jobs ask for, and doubles as Ian's public flagship portfolio project. It must stay clean and modular so other Filipino career shifters can use it later.

## v1 scope (Milestone 1 first)

In v1:
1. Visual skill map (nodes with 3 mastery levels: 1 Understands, 2 Builds with AI, 3 Debugs and explains alone)
2. Short visual lessons: picture → plain explanation → one small task
3. Code tracer: step through a short function line by line; variable watch table
4. Guided exercises with 3 progressive hints (hints used are recorded)
5. Independent checks: no-hints quizzes and "find the bug" tasks
6. Saved progress in browser storage, with Export / Import of a JSON backup
7. Lesson importer: lessons are JSON files, validated before use
8. One English / Taglish switch for the whole app; light and dark themes

Not in v1 (do not build, even if it seems easy): login, cloud database, paid AI API calls, job post analyzer, interview practice, recruiter showcase, n8n/webhooks. If Ian asks for one, remind him it is planned for later and ask whether to change the scope.

### Milestone 1 — done when all are true
- [ ] Public GitHub repo, at least one commit per session
- [ ] `npm run dev` runs the app locally
- [ ] Skill map shows 3 nodes; a finished one changes colour
- [ ] One full lesson (Unit 1: how a web app works) with diagram, English and Taglish text, one task
- [ ] Code tracer steps through one function, showing each variable's value
- [ ] One exercise with 3 progressive hints; hints used are recorded
- [ ] A 3-question check with no hints; score is saved
- [ ] Progress survives closing and reopening the browser
- [ ] Export downloads a file; Import restores it in a fresh browser
- [ ] A badly formatted lesson file is rejected with a clear message
- [ ] Ian can explain, without AI, what each main file does
- Tests: hints unlock 1→2→3; scoring counts right and wrong; lesson validator accepts good and rejects broken files; export→import round-trips; nothing cut off at phone width

## Stack

React + TypeScript (strict) + Vite + Tailwind CSS + Vitest. Browser `localStorage` for progress. Mermaid or plain SVG for diagrams. Deploy later on Vercel free tier.
Do not add any other library without asking Ian first and explaining in one line what it does and why it is needed.

## Folder ownership — two AIs work in this repo

| Folder | Owner |
| --- | --- |
| `src/` (app code and `*.test.ts` files), config files | **Claude** |
| `content/lessons/`, `docs/diagrams/` | **Gemini** (in Antigravity) |
| `docs/*.md` (shared rules) | Ian approves changes |

Never edit Gemini's folders. If a lesson file has a problem, describe it to Ian; do not fix it yourself.

## Claude runs the commands (Ian changed this on Dec 23, 2026)

The old no-autopilot rule is gone. Ian wants to leave Claude working while doing other things, and will learn the git and npm commands from lessons inside Hakbang (item 37) instead of typing them here.

**Claude runs:** `npm test`, `npm run lint`, `npm run build`, `npm run dev`, `npm ci`, `git add`, `git commit`, `git push`, `git pull`.

**Before every commit,** in this order:
1. `npm run lint`, `npm test` and `npm run build` are all green. Never commit or push on red.
2. A feature in `src/` → the `hakbang-reviewer` agent says "ready to commit". A new or changed lesson → the `lesson-checker` agent says PASS.
3. `git status` and `git diff`: add files by name (never `git add .`), and check there are no secrets, job scans or progress backups.
4. One feature per commit, with a `feat:` / `fix:` / `docs:` / `content:` message.

Then push to `main`. **A push goes live on Vercel**, so after it, check that the GitHub Actions run is green, and fix it if it is not.

**Never without Ian's OK in that session:** a new library, `npx`, force push, or anything that throws work away or rewrites history (reset, restore, rebase, stash, deleting files that are not yours). Most of these are blocked in `.claude/settings.json`.

**Working while Ian is away.** When Ian says "go" or "tuloy mo", keep taking the next step in "The one order to follow", one commit at a time. Stop only when:
- a step needs Ian: a lesson schema change, a new library, a change to an approved screen, or something outside v1
- a step needs Gemini: write the paste-ready prompt, then go on with the next app step that does not depend on it
- the same test or build still fails after two real tries

Finish with a short report: what is live now, the commits, what needs Ian.

**Keep the learning.** Every command or term that is new goes into `docs/toolkit-topics.md`, so it becomes a lesson.

## Which model does what

| Work | Who | Model and effort | Why |
| --- | --- | --- | --- |
| Building and fixing code | main session | Opus, medium | Strong enough for the code here, faster than high |
| Plans, design, scope | `hakbang-architect` | Opus, high | A wrong plan costs the most to undo |
| Check before a commit | `hakbang-reviewer` | Opus, high | A push goes live, so the last check thinks harder than the builder |
| Checking lessons | `lesson-checker` | Sonnet, high | Long, careful reading against a list of rules |
| Explaining to Ian | `explainer` | Sonnet, medium | Short, plain answers |
| Writing lessons and diagrams | Gemini 4 Neon (High), in Antigravity | | Owns `content/lessons/` and `docs/diagrams/` |

The names `opus` and `sonnet` always point to the newest version, so this table does not go stale. The settings live in `.claude/settings.json` and `.claude/agents/`.

## How to work, every task

- Plan first in 2–5 short bullets. Wait for Ian's OK on anything bigger than one file, unless Ian already said "go" for the step or is away (see "Working while Ian is away").
- Small steps: one feature or fix at a time.
- After each change, tell Ian in 2–3 lines **which file changed and why**, in plain words.
- Every logic function (hints, scoring, validation, storage, tracer) gets Vitest tests.
- End a task with what changed and the next step. A "check your understanding" question is optional and never blocks progress.
- Repetition belongs inside the app: lessons and checks bring ideas back with new examples. In chat, explain in plain English words (he finds English easier than Tagalog for technical terms).

## Lesson order (basic → advanced)

Ian will learn from these lessons with zero coding knowledge, so they must work for a true beginner.
- Each lesson adds about **one** new idea and uses only ideas taught in an earlier lesson.
- Every question must be answerable from what the screen shows.
- Check each new lesson against this before it is committed (lesson-checker agent).
- The order lives in `SKILL_NODES` in `src/lib/skill-map.ts`, not in the unit numbers. A new lesson gets its place there.
- Bigger design or scope questions → use the `hakbang-architect` agent. Before a feature is committed → run the `hakbang-reviewer` agent.
- If Ian asks "what does this do?" about any file or command → use the `explainer` agent.

## What to build next

Read `docs/improvement-plan.md` at the start of every session. It holds every numbered item (phases A to K) and, at the end, the order to do them in.

- Take the next unfinished step of **"The one order to follow"** at the end of that file, unless Ian names another one. Do not go by item number: some low numbers (19, 20, 29, 32) are parked.
- Say the step's number and title, then plan it with a small picture. One "go" from Ian can cover several steps.
- When an item is finished and committed, ask Ian whether to mark it `(done)` in that file.
- Items that change `docs/lesson-schema.md` or add a library still need Ian's OK first. Items in Phase H are for Gemini: describe them to Ian, do not edit lesson files.
- Keep sessions moving: explain each new symbol in one line when it comes up. Predict-first questions, explain-back and item 17 ("Ian writes 3 to 5 lines") are paused while Ian is building, not studying.

## Code style

- Readable over clever. Clear names (`hintsUsed`, not `h`). Small functions.
- Keep app logic in plain TypeScript files (e.g. `src/lib/`) separate from React components, so it is easy to test and to explain.
- Comments only where the "why" is not obvious.
- Every visible text string comes from the language files (English and Taglish); never hard-code UI text in one language.

## Design

Follow `docs/design-tokens.md` exactly: colours, fonts, spacing, the 5 approved screens. Light and dark themes; text contrast at least 4.5:1; touch targets at least 44px; works at phone width; layouts must not break when Taglish text is longer.

## Google AI Pro tools (Ian uses these manually; Claude cannot reach them)

- GitHub is the backup for code, lessons and docs/command-log.md — every push. Never put the repo inside a Google Drive sync folder.
- Google Drive (Drive for Desktop): only for progress exports (hakbang-progress-*.json). These are personal data and must never be committed to the public repo; keep them in .gitignore.
- NotebookLM: after each completed unit, remind Ian to upload that unit's lesson file and docs/command-log.md to his "Hakbang Study" notebook, for audio overviews, mind maps and flashcards.
- Gemini Deep Research: monthly refresh of PH job requirements (JobStreet, Indeed, OnlineJobs.ph).
- Gemini image tools / Flow: branding, logo and promo video only. Lesson diagrams stay SVG.
- Google AI Studio: only in Phase 4, for the free-tier Gemini API.
- Jules: do not use; a third AI changing the same repo would collide with Claude and Gemini.

## Privacy

- Never copy real code from Ian's lab system (LIS) or from Silip's private repo. Use simplified look-alike examples only, and only ones Ian approves.
- No patient data, names or real records in any example, lesson or test.
- This repo is public. Never commit secrets, `.env` files, or personal data.

@docs/design-tokens.md
@docs/lesson-schema.md
