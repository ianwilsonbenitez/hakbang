# Brief for Gemini: lesson work after the Nov 2026 review

First written on Nov 17, 2026; updated on Dec 23, 2026. The approved order of work is "The one order to follow" at the end of `docs/improvement-plan.md`.
`GEMINI.md` and `docs/lesson-schema.md` still apply in full. This file only adds the list of work and the quality bar.

## Roles

- **Author** (the stronger model, high effort): writes or changes one lesson file and its diagram.
- **Self-check** (the author, same session): goes through "Self-check before you hand over" below and fixes every problem before telling Ian the lesson is ready.
- **Final check** (Claude's `lesson-checker`, once): the code facts, and whether a beginner can follow it. Claude then commits. Only a "must fix" comes back to you. A "nice to have" waits for the next time that file is changed.

## Quality bar for every lesson

1. **Answerable from the screen.** Every question (task, exercise, check, bug check, tracer predict) must be answerable from the diagram and the `explain` paragraphs. The glossary is extra help, never the only place an idea appears.
2. **Symbols before use.** Ian still looks up `!`, `&&`, `===`, `? :`. Any symbol used in an exercise, tracer or bug check gets one sentence and one tiny example in `explain` first. At most **one new symbol per lesson**.
3. **Prompts do not give the answer away.** A bug check `prompt` only says what the code should do. The reason goes in `why`.
4. **`why` is a model answer.** The app will show `bugCheck.why` next to the learner's own explanation. Write it as 1–2 full sentences a learner could have said: what the line does, and what it should do.
5. **Predict questions need a short typed guess.** Ask for something that can be answered in a few words ("What does it return when hoursAhead is 6?").
6. **Options are shuffled on a retry.** Never write "both of the above" or refer to an option by its position or letter.
7. **Tracer inputs show a path.** Choose an input where a line is skipped, and say so in the note.
8. **Do not use `tracer.scenarios` or `arrange` yet.** They are planned (see `docs/design-phases-c-d-f.md`) but the app rejects them until Ian says they are built.
9. **The `id` is the file name, and it never changes.** The file `unit-02-decisions-in-code.json` must have `"id": "unit-02-decisions-in-code"`. The app saves progress by `id`, so once a lesson has been committed, never rename the file or change its `id`. Change the `title` instead if the name needs to change.
10. **One idea per paragraph.** Each `explain` paragraph brings one new idea, starts from an example, and is about 2 sentences (up to about 40 words in `en`). At most 4 paragraphs. If an idea does not fit, cut it or move it to the glossary; do not squeeze it in.
11. **Name lessons, not unit numbers.** The map order is not the unit order, so "Unit 2" confuses the learner. Write the lesson's name: "the lesson Comparing with ===".
12. **No long code inside a question.** On a phone, `if (…) { return … } else { return … }` inside a sentence is very hard to read. A Check question asks about the code shown above it with a **new input**, or about one short expression such as `80 >= 20 && false`. The Task and Practice steps show no code, so their questions use one short expression only.
13. **Call a symbol "new" only if it is new on the map.** The order is `SKILL_NODES` in `src/lib/skill-map.ts` (you may read it, not edit it).
14. **Add a `practice` list to each lesson you work on.** The app shows it right before Check, one question at a time, with the `why` after each tap and no score. Aim for 5 questions (the format allows 2 to 5), from easy to harder.
    - Same idea as the lesson, but new names, numbers and situations. Never a copy of a `check` or `task` question.
    - The screen shows only the question and its options: no lesson code, no diagram. Never write "the code above". Put any code it needs in the question as one short line, because line breaks do not show.
    - Use only symbols and words taught in this lesson or an earlier one.
15. Privacy as always: no real names, no patient data, nothing copied from the lab system or Silip.

## Self-check before you hand over

Do this after writing, in the same session. Open the saved file again and read it from the top; do not check from memory. Fix what fails, then check that part again. Hand over only when every line is a yes.

**The file**
1. It is valid JSON, and every learner text has both `en` and `tl` with the same meaning, numbers and code.
2. The `id` is the file name, and was not changed.
3. Exactly 3 `check` questions and exactly 3 hints. 2 to 4 options per question, 2 to 5 `practice` questions, 1 to 4 `explain` paragraphs, at most 14 lines in each code block.
4. Every `answer` is the `id` of one of its own options, and no two options in a question share an `id`.
5. Only the parts named in the task were changed.

**The facts**

6. For every question, work out the answer from the code or expression first, then compare it with `answer`. Exactly one option is right, and `why` gives the same result.
7. Run the tracer by hand. Every `line`, `vars`, `condition` and `skippedLines` matches what the code really does.
8. Put each of the `acceptedAnswers` in the blank: the code works. Count to `bugLine`: it is the wrong line, and the bug really changes the result for an input you can name.

**The beginner**

9. Count the `en` words of each `explain` paragraph: about 40 at most, one new idea, example first.
10. List every symbol and technical word in the lesson. Each was taught in an earlier lesson of `SKILL_NODES`, or is explained here before it is used.
11. Cover everything except one step's screen. Every question on it can still be answered (rules 1, 12 and 14).
12. The right option is not the longest one each time, and not always in the same position.
13. No unit numbers, no file paths in `explain`, no real names, no patient data.

## Finished tasks

Task 1 (fix Unit 1), Task 2 (Unit 0 as two lessons) and Task 3 (six lessons from Hakbang's own functions) are done. So are the lessons on if / else, comparisons, && || !, objects, lists and loops.

Task 4 (all four batches) and Task 5 (Git and npm) were finished on Dec 24, 2026. They stay below as examples; do not redo them. Lesson 6A (JSON) of Task 6 is done too.

## Task 4. Make the later lessons easy to follow (rest of plan item 34)

**Why:** Ian finished these lessons but found the later ones confusing. The facts are right; the paragraphs are too full. Units 7, 3, 4 and 5 have 52 to 63 words per paragraph on average. The lessons Ian found clearer have 30 to 39.

Do one batch per session, in this order. Change only the parts named. Keep every `id`, file name, tracer, exercise and bug check as it is, unless a batch says otherwise. Update `en` and `tl` together.

**Batch 1: the four hardest lessons**

| File | Rewrite `explain`, and also |
| --- | --- |
| `unit-07-getnodestatus.json` | `>` is called "the new symbol", but the lesson Comparing numbers already taught it. The one new idea here is: the first true check wins, so order matters. |
| `unit-03-parselanguage.json` | The last paragraph has 77 words and several ideas. Start from a small everyday example of `? :`, then show `parseLanguage`. Explain `null` in one short sentence. |
| `unit-04-unlocknexthint.json` | Show `Math.min(5, 3)` gives 3 first, then the hint counter. Leave `Math.max` for its own lesson. |
| `unit-05-markcheckscore.json` | Show `Math.max(3, 1)` gives 3 first, then the best score. |

In all four: no file paths such as `src/lib/progress.ts` in `explain`. A beginner does not know them yet. Also add `practice` to each (rule 14).

**Batch 2: the other full lessons**

`unit-09-comparisons.json`, `unit-08-if-else.json`, `unit-02-isbugline.json`, `unit-00b-function-and-return.json`, and paragraph 2 of `unit-00-what-is-code.json` (99 words). Rewrite `explain` and add `practice` (rule 14).

**Batch 3: questions with code squeezed into a sentence (rule 12)**

The `task` and `check` questions of `unit-10-and-or-not.json` and `unit-11-objects-and-dot.json` first, then `unit-00b`, `unit-08`, `unit-06` and `unit-07`. Keep the idea each question tests, and keep the right answer about as long as the wrong ones. Add `practice` (rule 14) to the ones that do not have it yet: `unit-10`, `unit-11` and `unit-06`.

**Batch 4: practice for the remaining lessons**

Add `practice` (rule 14) to `unit-00a-values-and-variables.json`, `unit-01-how-web-apps-work.json`, `unit-12-lists.json` and `unit-13-loops.json`. Change nothing else, except in `unit-13-loops.json`: `explain` paragraph 2 squeezes in `+` and `-` (keep only that `i++` adds 1 to `i`), and paragraph 3 uses `prices` and `count` before saying what they are.

## Task 5. First toolkit lessons: Git and npm (plan item 37)

**Why:** since Dec 23, 2026 Claude runs the git and npm commands, so Hakbang is where Ian learns what they do. The skill map already has a "Your real toolkit" row waiting for these lessons.

One lesson per session, Git first. The file names below are final.

| Lesson | New file | Diagram | `unit` | Title (`en`) |
| --- | --- | --- | --- | --- |
| 5A | `unit-14-git-commit.json` | `docs/diagrams/unit-14-git-commit.svg` | 14 | Git: saving every version |
| 5B | `unit-15-npm-scripts.json` | `docs/diagrams/unit-15-npm-scripts.svg` | 15 | npm: running the project |

**The one new idea**

- **5A:** a commit is one saved version of your files, with a message. `git status` shows what changed, `git add` chooses the files, `git commit -m "..."` saves them as one version. Do not teach `git push` or GitHub here; they get their own lesson.
- **5B:** `npm run` followed by a name starts a command that the project has already saved under that name. Use three: `npm run dev` (opens a test copy on your own computer), `npm test` (runs the automatic checks; `test` works without the word `run`) and `npm run build` (makes the final files for the browser). Do not teach installing packages here.

**The four `explain` paragraphs, in this order**

1. **What it is:** the tool in one plain sentence, with an everyday comparison.
2. **Why it exists:** the problem people had without it.
3. **You already did this:** a real command from this project, and what it did.
4. **How it fits:** where it sits in the steps, the same as in the diagram.

**What the file holds**

- `diagram`, `explain`, `glossary`, `task`, `practice` (5) and `check` (3).
- Leave out `exercise`, `bugCheck` and `tracer`. In the self-check, lines 7 and 8 and the hints then do not apply; say so instead of counting them.
- Without a tracer, the Check step shows **no code**. So every `check` question must also stand on its own: put the command inside the question.
- Ask about situations ("You changed 2 files but want to save only one. Which command chooses it?"), not about spelling a command from memory.
- Explain that a command is typed in the terminal, and what a terminal is, before the first command appears.
- Use only the commands named above. A made-up command or option is a must fix.

## Task 6. Job-ready lessons: JSON, waiting, errors, secrets (plan items K4 to K7)

**Do not start this task until Ian names it.** One lesson per session, in this order, because each one uses the lesson before it.

| Lesson | New file | `unit` | Title (`en`) | The one new idea |
| --- | --- | --- | --- | --- |
| 6A | `unit-16-what-is-json.json` | 16 | JSON: data that can travel | JSON is an object or a list written as plain text, so it can be saved in a file or sent to a server. |
| 6B | `unit-17-async-await.json` | 17 | Waiting with async and await | Some work takes time. `await` makes the function wait for the result before its next line runs. |
| 6C | `unit-18-status-codes.json` | 18 | Status codes: how a server answers | The server sends a number with every reply: 200 worked, 400 bad request, 401 not logged in, 500 the server broke. |
| 6D | `unit-19-try-catch.json` | 19 | When something fails: try and catch | Code in `try` runs first. If it fails, the computer jumps to `catch` instead of stopping. |
| 6E | `unit-20-secrets-env.json` | 20 | Secrets and the .env file | A password or key stays in a `.env` file that is never committed. |

Each lesson has a diagram in `docs/diagrams/` with the same name as its file.

**What the learner knows by then:** every JavaScript lesson on the map, and the Git lesson (5A). Not known yet: `fetch`, `JSON.parse`, promises, `new Error`, `throw`. Do not use them without one plain sentence first, and never more than one per lesson.

**Watch out for these facts**

- **6A:** in JSON the names need double quotes: `{ "total": 250 }`. JSON is text, so the dot does not work on it until the computer turns it back into an object. Good bug check: a name without quotes in a `.json` text.
- **6B:** `await` works inside a function marked `async`. It pauses only that function, not the whole app. Without `await` the variable holds "a result that is still coming", not the value. Good bug check: a missing `await`. Use a made-up function such as `getPrice()`, and say in the text that it takes about one second.
- **6C:** 401 means "we do not know who you are" (log in first). Do not teach 403 or 404 in the same lesson. Reuse `if` and `===`: `if (status === 200)`. No `fetch`.
- **6D:** when a line in `try` fails, the lines after it inside `try` do not run. Show this in the tracer with `skippedLines`. If nothing fails, `catch` is skipped. A status such as 400 does not make `catch` run by itself; do not say that it does.
- **6E:** `.gitignore` is the list of files Git leaves out. A key that was already committed must be replaced, because old versions keep it. A key in browser code can be read by anyone, even when it came from a `.env` file. Use fake keys only, such as `API_KEY=example-only`.

**What each file holds**

- 6A, 6B, 6C and 6D: all parts, with `exercise`, `bugCheck`, `tracer` and `practice` (5).
- 6E: `diagram`, `explain`, `glossary`, `task`, `practice` (5) and `check` (3) only, like the lessons in Task 5.

## What to hand back to Ian after each task

1. The file(s) you changed, and for each one: "Self-check: 13 of 13", the word count of each `explain` paragraph, and what the self-check made you fix. If a line is still a no, say which one and why.
2. Anything in the schema that stopped you from writing a good lesson.
3. A suggested commit message, and this line for Ian: "Sabihin kay Claude na i-check at i-commit ang lesson."
