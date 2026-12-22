# Brief for Gemini: lesson work after the Nov 2026 review

First written on Nov 17, 2026; updated on Dec 23, 2026. The approved order of work is "The one order to follow" at the end of `docs/improvement-plan.md`.
`GEMINI.md` and `docs/lesson-schema.md` still apply in full. This file only adds the list of work and the quality bar.

## Roles

- **Author** (the stronger model, high effort): writes or changes one lesson file and its diagram.
- **Reviewer** (the other model): reads the finished lesson as a beginner would and reports problems. The reviewer changes nothing.
- Claude's `lesson-checker` gives a third check: the code facts, and whether a beginner can follow it. Claude then commits. Ian passes the work between you.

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
12. **No long code inside a question.** On a phone, `if (…) { return … } else { return … }` inside a sentence is very hard to read. A Check question asks about the code shown above it with a **new input**, or about one short expression such as `80 >= 20 && false`. The Task step shows no code, so its question uses one short expression only.
13. **Call a symbol "new" only if it is new on the map.** The order is `SKILL_NODES` in `src/lib/skill-map.ts` (you may read it, not edit it).
14. **Do not add `practice` lists yet.** The format allows them, but the app has no screen for them, so the learner would see an empty step. Claude will say when it is ready.
15. Privacy as always: no real names, no patient data, nothing copied from the lab system or Silip.

## Finished tasks

Task 1 (fix Unit 1), Task 2 (Unit 0 as two lessons) and Task 3 (six lessons from Hakbang's own functions) are done. So are the lessons on if / else, comparisons, && || !, objects, lists and loops.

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

In all four: no file paths such as `src/lib/progress.ts` in `explain`. A beginner does not know them yet.

**Batch 2: the other full lessons**

`unit-09-comparisons.json`, `unit-08-if-else.json`, `unit-02-isbugline.json`, `unit-00b-function-and-return.json`, and paragraph 2 of `unit-00-what-is-code.json` (99 words). Rewrite `explain` only.

**Batch 3: questions with code squeezed into a sentence (rule 12)**

The `task` and `check` questions of `unit-10-and-or-not.json` and `unit-11-objects-and-dot.json` first, then `unit-00b`, `unit-08`, `unit-06` and `unit-07`. Keep the idea each question tests, and keep the right answer about as long as the wrong ones.

## What to hand back to Ian after each task

1. The file(s) you changed.
2. Anything in the schema that stopped you from writing a good lesson.
3. A suggested commit message, and this line for Ian: "Sabihin kay Claude na i-check at i-commit ang lesson."
