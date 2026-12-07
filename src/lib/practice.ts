import type { LocalizedText } from './language'
import type { Lesson } from './lesson'
import type { Progress } from './progress'
import { shuffle } from './shuffle'

// Item 35: a quick word quiz built from the "Words to know" of lessons the learner has started.
// No lesson file changes and nothing saved: it is only practice.

export type PracticeWord = { term: string } & LocalizedText

// The meaning of `word` is shown; the learner picks its term from `options` (terms only).
export type PracticeQuestion = { word: PracticeWord; options: string[] }

export const PRACTICE_OPTION_COUNT = 4
export const PRACTICE_QUESTION_COUNT = 5

// "If" and "if " count as the same word, so the same term never shows twice.
function termKey(term: string): string {
  return term.trim().toLowerCase()
}

// A lesson counts as started once it has any entry in progress.
// When two lessons explain the same term, the first lesson's meaning is kept.
export function collectPracticeWords(lessons: Lesson[], progress: Progress): PracticeWord[] {
  const seen = new Set<string>()
  const words: PracticeWord[] = []
  for (const lesson of lessons) {
    if (progress.lessons[lesson.id] === undefined) continue
    for (const entry of lesson.glossary ?? []) {
      const key = termKey(entry.term)
      if (seen.has(key)) continue
      seen.add(key)
      words.push({ term: entry.term, en: entry.en, tl: entry.tl })
    }
  }
  return words
}

// Each question needs 1 right word and 3 wrong ones, so fewer than 4 words means no practice yet.
export function canPractice(words: PracticeWord[]): boolean {
  return words.length >= PRACTICE_OPTION_COUNT
}

// A wrong option must not look right too. So it may not overlap the right word
// ("if" and "if / return", "!" and "!==") and may not be written inside the meaning that is shown.
export function isSafeWrongOption(word: PracticeWord, other: PracticeWord): boolean {
  const right = termKey(word.term)
  const wrong = termKey(other.term)
  if (right.includes(wrong) || wrong.includes(right)) return false
  const meaning = `${word.en} ${word.tl}`.toLowerCase()
  return !meaning.includes(wrong)
}

// A new mix every time: which words are asked, which wrong words appear, and where the right one sits.
// A word that does not have 3 safe wrong options is skipped, so there can be fewer questions than `count`.
// `random` gives a number from 0 up to (not including) 1; pass Math.random in the app.
export function buildPracticeQuestions(
  words: PracticeWord[],
  random: () => number,
  count: number = PRACTICE_QUESTION_COUNT,
): PracticeQuestion[] {
  if (!canPractice(words)) return []

  const questions: PracticeQuestion[] = []
  for (const word of shuffle(words, random)) {
    if (questions.length === count) break
    const safeWrong = words.filter((other) => other !== word && isSafeWrongOption(word, other))
    if (safeWrong.length < PRACTICE_OPTION_COUNT - 1) continue
    const wrongTerms = shuffle(safeWrong, random)
      .slice(0, PRACTICE_OPTION_COUNT - 1)
      .map((other) => other.term)
    questions.push({ word, options: shuffle([word.term, ...wrongTerms], random) })
  }
  return questions
}

export function isPracticeAnswerRight(question: PracticeQuestion, pickedTerm: string): boolean {
  return pickedTerm === question.word.term
}
