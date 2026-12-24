# Hakbang improvement plan (Nov 15, 2026)

Written by Claude Fable 5.2 after reading all of `src/`, Unit 1, and the docs.
**Status: approved by Ian on Nov 17, 2026 ("go na yan").** Schema changes and new libraries still need Ian's OK first, one at a time.

**Detailed designs for items 8–15 and 19–20 are in `docs/design-phases-c-d-f.md`. Read that file before building any of those items.**

For the AI that continues this work: follow `CLAUDE.md` as usual (plan first, tests for logic, one small step per commit). Each numbered item below is sized for one or two study sessions.

## The goal behind every item

Ian said two things: reading code makes him sleepy, and he wants both real learning and a good portfolio piece. So every change must do at least one of these:

- make the learner **do** something before reading (predict, choose, arrange, explain), or
- make a mastery pip **mean** something, or
- make the repo look like junior-developer work to a recruiter.

The lesson method to aim for is **PRIMM**, a known way to teach beginners to read code:

| Step | Meaning | Where it lives in Hakbang |
| --- | --- | --- |
| Predict | Guess what the code does before running | Tracer "Think first" |
| Run | Watch it run | Tracer Step button |
| Investigate | Explain why it did that | Explain-back (new, Phase C) |
| Modify | Change one thing and see the difference | Tracer with several inputs (new, Phase F) |
| Make | Write a small piece yourself | Exercise, later Parsons (Phase F) |

## Phase A. Close Milestone 1

1. **(done)** **Export / Import** with a round-trip test (already next on the roadmap). Reuse `parseProgress` for the imported file, so bad files are handled the same way as bad storage.
2. **(done)** **Show why a lesson was rejected.** `validateLesson` already returns `errors` with a `path` and a `code`, but `App.tsx` shows only `t.lessonInvalid`. Add one text per `LessonErrorCode` to `en.ts` / `tl.ts` and list `path: message` under the alert.
3. **(done)** **Phone-width check** in English and Taglish.

## Phase B. Portfolio basics (small, high value)

4. **(done)** **README.md.** It is still the Vite template. Replace with: what Hakbang is, a screenshot, how to run it, how lessons are validated, how two AIs share the repo, and what Ian learned. Ian writes the "what I learned" part himself.
5. **(done)** **LICENSE file.** Ian chooses (MIT is the usual choice for "others can use it").
6. **(done)** **Deploy on Vercel** and put the live link at the top of the README.
7. **(done)** **GitHub Actions**: one small file, `.github/workflows/ci.yml`, that runs `npm test` and `npm run build` on every push. It does not replace Ian running them himself; it shows recruiters a green check and teaches what CI is.

## Phase C. Make the pips honest

Today a learner can reach Level 3 by guessing: the bug check allows unlimited free taps on 6 lines, and the check shows the right answers and allows an instant retry.

Rule to keep: **the learner is never left stuck.** A full, correct explanation always appears. What changes is what gets recorded and what counts.

8. **(done)** **Record attempts.** New optional fields in `LessonProgress` (no `schemaVersion` bump; defaults in `parseProgress`):
   - `bugCheckWrongTaps` (whole number, the fewest is kept, like hints)
   - `checkAttempts` (whole number, goes up by one per finish)
   Show them quietly ("Found after 2 wrong taps"). Tests for each new `mark…` function.
9. **(done)** **Explain-back in the bug check** (this is in the approved design, screen 4). After the right line is tapped: a text box "In your own words, why is this a bug?" Then show the model answer (`bugCheck.why`) next to what the learner wrote, with two buttons: "Mine says the same" / "Not quite yet". Save only the yes/no as `bugCheckExplained`. The typed text is not saved in the first version.
10. **(done)** **New Level 3 rule** in `getMastery`: check passed **and** bug found **and** `bugCheckExplained === true` (when the lesson has a bug check). Update `mastery.test.ts`.
11. **(done)** **Shuffle the options on a check retry**, so a retry is not "tap the same position". A pure function `shuffleOptions(options, random)` with the random source passed in, so the test can control it.
12. **(done)** **Tracer "Think first" needs a commitment.** No schema change: the learner must type a short guess before "Show answer" unlocks. Later (schema change, needs approval): `predict.options` + `predict.answer`, shaped like a `task`, so the guess is a tap.
13. **(done)** **Score colour**: "Your score" is green even at 0 of 3. Use amber below `CHECK_PASS_SCORE`.

Later, with the Review screen: Level 3 is "confirmed" only when the check is passed again on a different day. That needs a saved date, as already noted in `later-ideas.md`.

## Phase D. One thing per screen

14. **(done)** "Try it" stacks five panels (task, tracer, exercise, check, bug check). Split the lesson into steps: **Picture → Explain → Task → Trace → Build → Check**. Add `getLessonSteps(lesson)` in `lesson-flow.ts` that leaves out steps a lesson does not have; test it. Keep the "hidden, not removed" pattern so typed answers survive.
15. **(done)** Show small step dots and "2 of 6", so a 10-minute lesson feels short.

## Phase E. Hakbang teaches Hakbang

This answers the Milestone 1 line "Ian can explain, without AI, what each main file does", and it is the portfolio story: *the app's lessons trace the app's own code.*

16. **(done)** **Lessons from our own functions** (Gemini writes them, in the normal format; these are our own code, so no privacy issue):

    | Function | File | Idea it teaches |
    | --- | --- | --- |
    | `unlockNextHint` | `exercise.ts` | `Math.min` as a ceiling |
    | `isBugLine` | `bug-check.ts` | `===` returns true or false |
    | `parseLanguage` | `language.ts` | `? :` picks one of two values |
    | `markCheckScore` | `progress.ts` | `Math.max`, keeping the best |
    | `getNodeStatus` | `skill-map.ts` | order of `if` checks matters |
    | `isAcceptedAnswer` | `exercise.ts` | `.some()` over a list |

    Each one gets a tracer and a bug check (for example `Math.max` swapped for `Math.min`).

    **Needed first (Claude):** `App.tsx` imports only `unit-01`. Before these lessons can be seen, the app must load every file in `content/lessons/`, validate each one, and give each a node on the map. Plan this as its own item before item 16. The full brief for Gemini is in `docs/gemini-brief.md`.
17. **Ian writes 3 to 5 lines per session.** Claude writes a failing test first; Ian writes the function body; `npm test` turns green. First candidates: `isCheckPassed(score)` in `mastery.ts`, `countFinishedNodes(...)`, `backupFileName(date)` for Export.
18. **(done)** Replace reading `docs/file-map.md` with a one-minute explain-back in chat at the start of a session: one file, three sentences, in Ian's words.

## Phase F. Richer practice (schema changes, Ian approves, tell Gemini)

19. **Tracer scenarios.** `tracer.scenarios[]`, each with its own `predict` and `steps` (for example `hoursAhead = 6`, then `12`). The learner sees the same code take a different path. Old lessons with a single `steps` list keep working.
20. **Parsons exercise**: the lines of a short function are shown shuffled and the learner taps them into the right order. No typing, works well on a phone, and research on beginners finds it teaches almost as well as writing code in less time. New optional `arrange` block.

## Phase G. Match the approved design

21. **(done)** Top bar with the language and theme switches at the top right (today they are large buttons under the title, with a "Theme: Dark" line).
22. **(done)** Skill map: dot-grid background, the selected-skill panel with its 3 steps and a "Continue lesson" button, and pip labels that can be read on a phone (`title` does not show on touch).
23. **(done)** A node with no lesson says "Coming soon", not "Locked". Nothing unlocks it, so "Locked" is misleading.
24. **(done)** Exercise panel: when already solved, show the accepted answer inside the code instead of an empty box.
31. **(done)** **"You are here" on the skill map** (Ian chose this small version, Dec 5, 2026). A "Continue where you left off" card at the top of the skill map with the next lesson's name and a Start button, and a "Next" highlight (indigo border and label) on that node. The next lesson is the first unfinished node in `SKILL_NODES` order. About 1 session. The bigger path redesign is item 32.

## Phase H. Content notes for Gemini (Ian passes these on)

25. **(done)** **Unit 1 jumps.** The explanation is about browser, server and database, but the exercise asks the learner to type `result.verified === true`. `if`, `===` and the dot are only in the glossary. Either move the code parts to Unit 0, or add them to the explanation with one example each.
26. **(done)** The bug check prompt gives the answer away ("=== checks, a single = overwrites"). Move that sentence to `why`.
27. **(done)** Unit 0 as two short lessons (values, then function and return), as already agreed.
28. **(done)** Validator additions on Claude's side: allow `unit: 0`; reject two options with the same `id`; reject an exercise whose `code` has no `____`.

## Phase I. Later

29. **Offline and installable (PWA).** Self-host the two fonts, add a manifest and a service worker. Probably needs one library (`vite-plugin-pwa`), so ask Ian first.
30. **AI feedback on explanations.** A paid AI API is outside v1. The free Gemini API is planned for Phase 4. Until then the model answer plus the self-check in item 9 does the job, and Ian can paste an explanation into chat for a second opinion.
32. **Path-style skill map** (idea from a friend's test, Dec 5, 2026: "like a learning app with a map"). One road from top to bottom, one circle per lesson, section headers with "x of y", the current lesson larger with "You are here", tap a circle to see its 3 pips. It changes approved Screen 1 in `docs/design-tokens.md`, so Ian approves the design first. Only after Milestone 1 and after item 31. About 2–3 sessions.

## Phase J. Clearer lessons and more practice (Ian chose this, Dec 6, 2026)

Ian's real use of unit 10: the Explain text was hard at first, but it clicked once he did the tasks. The reason is density: some paragraphs bring 3 to 5 new ideas at once (unit 10 E3, unit 6 E3, unit 1 E3, unit 0A E3). The tasks teach one idea at a time, so Explain should too.

33. **(done)** **Explain one paragraph at a time.** Show the first paragraph with a "Next" button that reveals the next one; the task appears after the last paragraph. App only, no schema change. About 1 session.
34. **(done)** **Rewrite the dense paragraphs (Gemini).** Rule: one new idea per paragraph, example first, about 2 sentences. Start with units 10, 6, 1 and 0A, then the rest. Claude gives Ian one paste-ready Gemini prompt and adds the rule to the lesson-checker so new lessons follow it. No schema change (`explain` already allows up to 4 paragraphs; if 4 is too few, that is a schema change, Ian approves).
35. **(done)** **Practice mode from "Words to know".** Quick questions built from each lesson's glossary (which word matches this meaning?), for lessons already started. No schema change. About 1–2 sessions.
36. **(app part done, Dec 23, 2026; Gemini writes the questions in Task 4 of `docs/gemini-brief.md`)** **More practice questions per lesson.** A new optional `practice` list in each lesson, shaped like `check` questions, with new examples of the same idea. Schema change: Ian approves, both AIs are told. About 2 sessions.

37. **"Your real toolkit" lessons (Gemini, Ian asked Dec 6, 2026).** A new skill map column for tools and terms Ian already uses without knowing their names. Each lesson teaches like a school class:
    1. **What it is**: the product or idea in one plain sentence (for example "GitHub is a website that keeps a copy of your code online, with every saved version").
    2. **Why it exists**: the problem it solves, and what people did before it.
    3. **You already did this**: the real command or file from Ian's own work (`git push`, `npm test`, `CLAUDE.md`).
    4. **How it fits**: a diagram of where it sits in the workflow (computer → GitHub → Vercel).
    Make it interactive, not a wall of text (Ian, Dec 6: short attention span, he skips long text): tap-to-reveal, short cards, one idea per tap. The source list is `docs/toolkit-topics.md`: Claude adds every term from each session there, because Ian scans chat instead of reading it all. First lessons: Git and GitHub (version control, commit, push, remote repo), npm (dependencies, dev server, build), testing (unit test, regression), CI/CD and deploy (Vercel), AI work (prompt, system prompt and `CLAUDE.md`, agents and subagents, MCP, human-in-the-loop, hallucination check). Later: JSON and schema, `.gitignore` and secrets, design tokens, responsive design, accessibility, i18n, PWA, Docker containers. Normal lesson format; `exercise` and `bugCheck` can be left out. Claude adds the column to `SKILL_NODES` (no schema change).

38. **Quick check after each Explain paragraph.** One tap-to-answer true/false question under a paragraph; the next paragraph opens after an answer (right or wrong, with a one-line why). Schema change: optional `quickCheck` per paragraph (Ian approves, both AIs told). About 2 sessions.
39. **Tappable Picture.** Tap a part of the diagram (browser, server, box) to see its name and one-line meaning. Needs a way to name parts in the SVG (for example `data-part` ids) plus a short text list in the lesson. Schema change, Ian approves. About 2 sessions.
40. **Moving pictures (animated, step-by-step diagrams).** Show how it works, like a short clip, but made of plain SVG and CSS: tap "Next" and the request arrow travels browser → server → database, a value drops into the variable box, the ▶ line moves. No video files, no library; works in both themes and both languages. Start with one diagram (unit 1) to see the effort. Ian decides after items 38–39. Real video clips are not planned: big files, hard to update, one clip per language.
41. **(done)** **Refresher course, before job applications (Ian asked Dec 9, 2026).** One "Refresher" card: about 10 mixed, no-hints questions taken from the `check` questions of finished lessons plus their "Words to know", in a new mix each time. At the end: the score, and a "Review these" list of the lessons with wrong answers, each with an Open button. No schema change, no new lesson files. Place after item 37 so it also covers the toolkit lessons. Real job posts (Ian pastes the "missing skills" from a job post check) can decide which lessons it favours. About 1–2 sessions.

**Order Ian chose (Dec 6, 2026):** 33 → 34 → 35 → 31 → 19 → 20 → 36 → 37. Items 38–40: Ian approved them in principle on Dec 6, 2026 ("magagawa yan, I'll approve it"); goal: the app keeps feeling new when he comes back. Place them after 37 unless Ian moves them; each schema change is still shown to Ian before it is made.

## Suggested order

A (1–3) → B (4–7) → C (8–13) → D (14–15) → E (16–18, start item 17 right away, alongside everything else) → H in parallel through Gemini → G → F → I.

## Study habits that keep it from being sleepy

- 20 to 25 minute blocks, then stand up. Stop while it is still interesting.
- Never start by reading code. Start with a question: "what will this return for 6?" Then look.
- Say the answer out loud or type it before revealing anything.
- One new symbol per session, written on a card (`!`, `&&`, `===`), used the same day.
- End each session by writing three lines of what was learned, without looking.

## Phase K. Job-ready skills (Ian approved Dec 9, 2026)

From a PH job market scan (kept private, not in this repo) and plans by hakbang-architect and Gemini. Lessons are written by Gemini inside Hakbang. Real setups (n8n workflow, API keys, MCP server, RAG bot) are practice projects in separate repos, because n8n, webhooks and calling APIs from the app are outside v1. Each lesson adds one new idea, basic first.

- K1. **(done)** Objects `{ key: value }` and the dot (`order.total`).
- K2. **(done)** Lists `[ ]`: `[0]` and `.length`.
- K3. **(done)** Loops.
- K4. What is JSON? (objects and lists as plain text that can travel).
- K5. Waiting with `async` / `await`.
- K6. Two lessons (Ian approved the split, Dec 24, 2026): status codes (200, 400, 401, 500), then `try` / `catch`.
- K7. Secrets in `.env` (shared with the item 37 toolkit column).
- K8. APIs, 3 lessons: GET vs POST; reading a JSON reply; API keys and headers.
- K9. Webhooks: polling vs a doorbell.
- K10. n8n, 3 lessons: triggers and nodes; mapping data; the error path. Then practice outside: Form → Sheets → email.
- K11. Calling an LLM API, 4 lessons: the call shape; system vs user prompt; tokens and cost; never put a key in the browser. Then practice outside: a free Gemini API step in n8n.
- K12. MCP, 3 lessons: what MCP is; client vs server; reading a tool definition. Then practice outside: a tiny MCP server (new library, Ian approves).
- K13. RAG, 3 lessons: why AI guesses; chunk and search; retrieve then answer. Then practice outside: a bot that answers from Hakbang's own docs (never LIS).
- Later: Python bridge (JS vs Python), 3–4 lessons. See later-ideas.md.

## The one order to follow (Ian, Dec 9, 2026: "always build in order")

Each session takes the next unfinished step here. Lessons (Gemini) and app work (Claude) can share a session.

Shortened on Dec 10, 2026 (Ian: "park na lang"): only job skills stay. Items 19, 20, 29, 32, 38–40, the Python bridge and the extra K8–K13 lessons are parked in `docs/later-ideas.md`, not deleted.

1. Item 4: README "What I learned" (job-ready pass; Ian answers 3 questions in his own words) **(done)** + check the Milestone 1 list (still open).
2. **(done)** K1 → K2 → K3 (the missing JS basics).
   **Apply checkpoint:** after steps 1–2, Claude tells Ian he can start applying to junior roles. Learning continues in parallel.
3. Item 36 (practice questions per lesson).
4. Item 37 toolkit column, together with K4 → K7. Git and npm lessons come first: since Dec 23, 2026 Claude runs those commands, so Hakbang is where Ian learns them.
5. K8 → K13, one lesson each.
6. **(done)** Item 41 refresher.
