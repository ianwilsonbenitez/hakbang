# File map: what each main file does

Ian's cheat sheet. Goal (Milestone 1): explain each main file without AI.
Update this file whenever a file is added or its job changes.

Two kinds of code files:
- **`src/lib/*.ts`** = logic. Plain TypeScript, no screen. Has a `*.test.ts` next to it.
- **`src/*.tsx`** = screens and parts of screens. They show things and call the logic.

## How it fits together

```
index.html → main.tsx → LanguageProvider → App ─┬─ TopBar           (language and theme switches)
                                                ├─ SkillMapScreen   (the map, "Up next" card)
                                                ├─ PracticeScreen   (word quiz)
                                                ├─ RefresherScreen  (mixed questions)
                                                ├─ BackupPanel      (Export / Import)
                                                └─ LessonScreen     (one lesson, step by step)
                                                     ├─ StepDots       (dots and "2 of 6")
                                                     ├─ DiagramView    (Picture)
                                                     ├─ (inside itself) (Explain + task)
                                                     ├─ TracerPanel    (Trace)
                                                     ├─ BugCheckPanel  (Debug)
                                                     ├─ ExercisePanel  (Build)
                                                     ├─ LessonPracticePanel (Practice)
                                                     └─ CheckPanel     (Check)

Where a lesson comes from:
  content/lessons/*.json → lib/lesson-library → lib/lesson (checks it) → App → LessonScreen

Where progress goes:
  a click in a panel → App → lib/progress → localStorage → lib/mastery (3 pips) → the map
```

## App files (`src/`)

| File | What it does |
| --- | --- |
| `main.tsx` | Starts the app. Puts `App` inside `LanguageProvider` and draws it into the page. |
| `App.tsx` | The top component. Holds the theme, the saved progress and which screen is open (map, lesson, practice or refresher). Loads every lesson once with `loadLessonLibrary`. Saves progress only in a click handler, never on load. |
| `SkillMapScreen.tsx` | The skill map: 4 columns of nodes with the Toolkit row under them, each with a status and 3 pips. Also the "Up next / Continue" card, the "Next" label, and the panel for the selected skill. |
| `LessonScreen.tsx` | One lesson, one step at a time: Picture, Explain (with the task under it), Trace, Debug, Build, Practice, Check. Steps a lesson does not have are left out. Panels are hidden, not removed, so typed answers stay.
| `TracerPanel.tsx` | The code tracer: a guess first, then step through the code and watch the variables. |
| `BugCheckPanel.tsx` | Tap the line with the bug, explain it in your own words, then compare with the model answer. |
| `StepDots.tsx` | The dots at the top of a lesson, with "2 of 6". A finished step shows a check mark. |
| `PracticeScreen.tsx` | The word quiz from "Words to know", and its card on the map. Nothing is saved. |
| `RefresherScreen.tsx` | The refresher: up to 10 mixed questions from finished lessons, then the score and the "Review these" list. Also its card on the map. Nothing is saved. |
| `CodeLines.tsx` | A lesson's code with line numbers, shown above a question in Check and in the refresher. |
| `BackupPanel.tsx` | Export and Import of the progress file, with a warning before replacing. |
| `TopBar.tsx` | The app name, the language switch and the theme switch. |
| `LessonInvalid.tsx` | What shows when a lesson file is broken: the list of problems. |
| `ExercisePanel.tsx` | The guided exercise: code with a blank, a text box, and 3 hints that unlock in order. Reports the hints used when the answer is right. |
| `LessonPracticePanel.tsx` | The warm-up before Check: tap an answer and the "why" shows right away. No score, nothing is saved. Not the word quiz (that is `PracticeScreen.tsx`). |
| `CheckPanel.tsx` | The 3-question check, no hints, with the lesson's code shown above each question. The score and the "why" show at the end. A retry shuffles the options. |
| `DiagramView.tsx` | Shows the lesson's SVG picture inline, so it follows the light / dark theme. Shows the alt text if the picture is missing or unsafe. |
| `LanguageProvider.tsx` | Holds the current language (English / Taglish), saves it, and shares it with every component. |
| `language-context.ts` | The shared "box" for the language, plus `useLanguage()` to read it from any component. |
| `index.css` | Colours and fonts (the `--hk-*` variables for dark and light) and the Tailwind setup. |
| `i18n/en.ts` | Every visible English text of the app. It defines the list of keys. |
| `i18n/tl.ts` | The same keys in Taglish. TypeScript complains if a key is missing. |
| `i18n/strings.ts` | Puts `en` and `tl` together so the app can pick one by language. |

## Logic files (`src/lib/`)

| File | What it does |
| --- | --- |
| `lesson.ts` | `validateLesson`: checks a lesson JSON file. Returns the lesson, or a list of errors with a path and a code. |
| `lesson-flow.ts` | Which steps a lesson has and their order (`getLessonSteps`), next / previous step, which steps are done, and `isCorrectAnswer`.
| `lesson-library.ts` | Finds every file in `content/lessons/` and checks each one. A new lesson file is picked up by itself. |
| `lesson-errors.ts` | Turns the problems of a broken lesson file into short lines, and limits how many show. |
| `explain-reveal.ts` | Shows the Explain text one paragraph at a time. |
| `tracer.ts` | The tracer rules: next / previous step, skipped lines, and "a guess is needed first". |
| `bug-check.ts` | The bug check rules: is this the bug line, count wrong taps once per line, and is the explanation long enough. |
| `practice.ts` | Builds the word quiz, and avoids wrong options that could also be right. |
| `refresher.ts` | Builds the refresher round (7 check questions and 3 words, from as many finished lessons as it can) and the "Review these" list. |
| `shuffle.ts` | Mixes a list into a random order without changing the original. |
| `backup.ts` | Names and writes the backup file, and checks a file before Import. |
| `progress.ts` | Saved progress: `parseProgress` (checks untrusted data), `loadProgress`, `saveProgress`, and one `mark...` function for each thing the learner does. Each makes a new object and never edits the old one. Keeps the best score, the fewest hints and the fewest wrong taps. |
| `exercise.ts` | The exercise rules: `isAcceptedAnswer` (ignores spaces next to symbols, quote style and a final `;`), the hint rules (0 → 1 → 2 → 3 and stop), and finding the blank `____` in the code. |
| `check.ts` | `scoreCheck`: counts right and wrong answers. A question with no answer counts as wrong. |
| `mastery.ts` | `getMastery`: works out the 3 pips (Understands, Builds, Debugs) from saved facts. `isFinished` is true when all 3 are on. The pass mark is `CHECK_PASS_SCORE`. |
| `skill-map.ts` | `SKILL_NODES`: every skill **in learning order**. Also `getNodeStatus` (coming soon, not started, in progress, finished) and `getNextNode` ("you are here"). |
| `theme.ts` | Dark / light: parse, toggle, load and save. |
| `language.ts` | English / Taglish: parse, toggle, load and save. `pick` chooses the right text from `{en, tl}`. |
| `diagrams.ts` | `findDiagram` finds the SVG text by file name. `isSafeSvg` rejects scripts and event handlers. |
| `*.test.ts` | Vitest tests for the file with the same name. Run with `npm test`. |

## Content (not ours to edit: Gemini writes these)

| File | What it is |
| --- | --- |
| `content/lessons/*.json` | 18 lessons, one file each. Format is in `docs/lesson-schema.md`. The unit number is not the order; `SKILL_NODES` is. |
| `docs/diagrams/*.svg` | One picture per lesson. Uses `currentColor` so it follows the theme. |

## What is saved in the browser (localStorage)

| Key | Value | Written by |
| --- | --- | --- |
| `hakbang-theme` | `dark` or `light` | `lib/theme.ts` |
| `hakbang-language` | `en` or `tl` | `lib/language.ts` |
| `hakbang-progress` | JSON: `schemaVersion` and a `lessons` map. Each lesson can have `taskPassed`, `exerciseSolved`, `exerciseHintsUsed`, `checkBestScore`, `checkAttempts`, `bugCheckPassed`, `bugCheckWrongTaps` and `bugCheckExplained`. | `lib/progress.ts` |

## Config and project files

| File | What it does |
| --- | --- |
| `package.json` | Project name, scripts (`dev`, `build`, `test`, `lint`) and the list of libraries. |
| `vite.config.ts` | Vite (dev server and build) with the React and Tailwind plugins, and the Vitest settings. |
| `tsconfig*.json` | TypeScript rules (strict mode). |
| `eslint.config.js` | Code style rules checked by `npm run lint`. |
| `index.html` | The single page the app is drawn into. |
| `.gitignore` | Files Git must not track (`node_modules`, `dist`, progress backups). |
| `CLAUDE.md`, `GEMINI.md` | Rules for the two AIs. |
| `docs/design-tokens.md`, `docs/lesson-schema.md` | Look and feel, and the lesson file format. |
| `docs/improvement-plan.md` | The numbered plan. The end of the file says what to do next. |
| `docs/gemini-brief.md` | The current lesson work for Gemini, and the quality rules. |
| `docs/toolkit-topics.md` | New terms from each session, waiting to become lessons. |
| `docs/later-ideas.md` | Ideas that are not in v1. |
| `.claude/settings.json` | Which model Claude uses here, and which commands are blocked. |
| `.claude/agents/` | The 4 helpers: architect (plans), reviewer (checks code), lesson-checker (checks lessons), explainer (explains). |
| `.github/workflows/ci.yml` | The robot on GitHub that runs lint, tests and build after every push. |

## Terms I met

One line each, in plain words. Add a new line whenever a new word shows up.

**React**

| Term | Meaning |
| --- | --- |
| component | A function that returns a piece of screen, like `LessonScreen`. |
| props | Inputs a parent gives to a component, like `taskPassed` and `onTaskPassed`. |
| state | A value React remembers between redraws (`useState`). Changing it redraws the screen. |
| callback | A function passed down as a prop so a child can tell its parent "something happened". |
| lifting state up | Keeping the state in the parent (`App`) so it survives when a child disappears. |
| mount / unmount | A component appears on screen / is removed. `ExplainStep` is unmounted when you leave that step, so its own state would reset; that is why `LessonScreen` keeps the paragraph count. |
| effect (`useEffect`, `useLayoutEffect`) | Code that runs after the screen is drawn, and again when the values in its `[ ]` change. Not for "save when the user did something"; use a click handler for that. |
| context / provider | A shared box any component can read, like the current language. |

**Data and safety**

| Term | Meaning |
| --- | --- |
| immutable update | Do not edit the old object; make a new one with the change (`{ ...old, new }`). React sees "new object" and redraws. |
| parse / validate | Check data you do not trust and keep only the good parts. Never throw. |
| `schemaVersion` | A number in saved data. If it does not match, the app starts empty and does not overwrite what is saved. |
| idempotent | Doing it twice gives the same result as doing it once (`markTaskPassed`). |
| spread (`...`) | Copies everything from an old object so you can add one change on a new copy. |
| pip | One of the 3 small dots on a skill node. Lit means that level is reached. |
| best score | `markCheckScore` keeps the highest score, so a bad retake never takes progress away. |
| localStorage | The browser's small saved box for this site. See it in DevTools, Application tab. |
| defense in depth | More than one safety check, so one mistake does not break everything (`isSafeSvg` plus our own repo). |
| `currentColor` | An SVG colour that copies the page's text colour, so the picture follows light and dark. |

**Tools and workflow**

| Term | Meaning |
| --- | --- |
| Vitest test | A small program that checks one function gives the right answer. `npm test`. |
| lint | A style and mistake checker. `npm run lint`. |
| build | Turns the app into the final files, and checks TypeScript types. `npm run build`. |
| type (TypeScript) | A label saying what shape a value has, so mistakes show before the app runs. |
| commit / push | Save a snapshot with a message / upload it to GitHub. |
| i18n | "Internationalization": every visible text lives in `en.ts` and `tl.ts`, not in the screens. |
