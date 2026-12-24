# Toolkit topics from our sessions

Ian scans chat, he does not read every line. So every tool, term or command that comes up in a Claude session is added here, and Gemini turns this list into "Your real toolkit" lessons (item 37 in `improvement-plan.md`). Ian studies them in Hakbang later.

Claude adds new rows at the end of each session. Gemini marks a row `(lesson)` when a lesson covers it.

Each lesson teaches it like school: **what it is**, **why it exists**, **you already did this**, **how it fits** (a picture).

| Date | Term | One-line meaning | Where Ian met it |
| --- | --- | --- | --- |
| 2026-12-06 | Version control | Saving every version of the code so you can go back | Every `git commit` |
| 2026-12-06 | Commit message convention | A fixed style for commit messages | `feat:`, `docs:`, `content:` |
| 2026-12-06 | Remote repository | A copy of the code on the internet | GitHub, after `git push` |
| 2026-12-06 | CI (Continuous Integration) | A robot runs the tests on every push | `.github/workflows/ci.yml`, GitHub Actions tab |
| 2026-12-06 | CD (Continuous Deployment) | Passing code goes live automatically | Vercel after a push |
| 2026-12-06 | Staged / untracked / modified | Git's three labels for files before a commit | `git status` output |
| 2026-12-06 | LF vs CRLF | Two ways to mark a line ending (Mac/Linux vs Windows); git converts them | `git add` warnings |
| 2026-12-06 | Commit ID (hash) | A short code that names one commit | `124d45a` |
| 2026-12-06 | Dev server / localhost | A test copy of the app on your own computer | `npm run dev` |
| 2026-12-06 | Dependencies | Code from other people that the app uses | `npm install`, `npm ci` |
| 2026-12-06 | Unit test / regression | A small automatic check; something that used to work breaks | `npm test` |
| 2026-12-06 | Build | Turning code into the final files the browser loads | `npm run build` |
| 2026-12-06 | Linting | A tool that checks code style and common mistakes | `npm run lint` |
| 2026-12-06 | Separation of concerns | Each part does one job | `src/lib/` vs components |
| 2026-12-06 | JSON / schema / validation | A data format; its rules; checking the rules before use | Lesson files, `lesson-schema.md` |
| 2026-12-06 | Serialization | Turning saved data into a file and back | Export / Import backup |
| 2026-12-06 | Secrets and `.gitignore` | Keeping private files out of a public repo | Progress exports, `learning-log.md` |
| 2026-12-06 | Design tokens | Named colours and sizes used everywhere | `design-tokens.md` |
| 2026-12-06 | Responsive design | Layout adapts to phone or desktop | "Works at phone width" |
| 2026-12-06 | Accessibility (a11y) | Usable by everyone, including screen readers | 44px buttons, `aria-live` |
| 2026-12-06 | i18n | Supporting more than one language | English / Taglish switch |
| 2026-12-06 | PWA | A website that works like an installed app | "Add to Home Screen" on iPhone |
| 2026-12-06 | React `key` | Tells React "this is a different item, start fresh" | `key={lesson.id}` in item 33 |
| 2026-12-06 | Prompt engineering | Writing clear instructions for an AI | Paste-ready Gemini prompts |
| 2026-12-06 | System prompt / context | Rules the AI reads before it starts | `CLAUDE.md` |
| 2026-12-06 | AI agent / subagents | An AI that uses tools in steps; several AIs with one job each | Claude Code, lesson-checker, reviewer |
| 2026-12-06 | MCP | A standard way to plug tools into an AI | Artifacts and Figma tools in Claude |
| 2026-12-06 | Human-in-the-loop | A person approves each important step | Ian says "go"; schema changes and new libraries wait for Ian |
| 2026-12-06 | Hallucination check | Checking that AI output is really correct | lesson-checker on Gemini's lessons |
| 2026-12-06 | Persistent memory | The AI remembers across sessions | Claude's memory notes |
| 2026-12-06 | Remote Control | Driving a session on your computer from your phone | `/remote` |
| 2026-12-06 | Containers (Docker) | An app packed with everything it needs to run | Ian's Docker project |
| 2026-12-10 | Short-circuit (`&&`) | If the first part is false, JavaScript skips the second part | Unit 11 tracer fix |
| 2026-12-10 | Lesson checker (review step) | A second AI checks work before it is committed | `lesson-checker` agent |
| 2026-12-23 | `git status` | Shows which files changed and what is ready to commit | Run before every commit |
| 2026-12-23 | `git add` | Chooses which changed files go into the next commit | Claude runs it now; Ian typed it until Dec 17 |
| 2026-12-23 | `git commit -m "..."` | Saves the chosen changes as one version, with a message | Same |
| 2026-12-23 | `git push` | Sends the commits to GitHub; Vercel then updates the live app | Same |
| 2026-12-23 | `npm test` / `npm run lint` / `npm run build` | The three checks that must be green before a commit | Same |
| 2026-12-23 | Quality gate | Checks that must pass before work can go live | Lint, test, build, reviewer, then push |
| 2026-12-23 | Model and effort | Which AI does a job, and how long it thinks first | Opus medium builds; Opus high plans and reviews |
| 2026-12-23 | Permission rules (allow / deny) | A list of what an AI agent may and may not run | `.claude/settings.json` |
| 2026-12-24 | Working directory | The folder a command starts from; the wrong one can make a command fail | Tests failed from `e:\` but passed from `E:\` |
| 2026-12-24 | Reusable component | One piece of the screen, written once and used in many places | `CodeLines` in Check and Refresher |
| 2026-12-24 | Audit script | A small program that checks every screen by itself and reports the problems | Found the scroll problem in 122 of 198 moves |
| 2026-12-24 | Before and after measurement | Measuring the same thing before and after a fix, to prove the fix worked | 122 bad moves became 0 |
| 2026-12-24 | Contrast ratio (4.5:1) | How clearly text stands out from its background | "Coming soon" cards were too faint |
