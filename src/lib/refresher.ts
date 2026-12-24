import type { LocalizedText } from './language'
import type { Lesson } from './lesson'
import { isCorrectAnswer } from './lesson-flow'
import { getMastery, isFinished } from './mastery'
import { buildPracticeQuestions, collectPracticeWords } from './practice'
import type { Progress } from './progress'
import { shuffle } from './shuffle'
import { getLessonParts } from './skill-map'

// Item 41: a mixed, no-hints round of questions from the lessons the learner has finished.
// No lesson file changes and nothing is saved in progress.

export type RefresherQuestion = {
  lessonId: string
  // 'check' comes from a lesson's Check; 'word' shows a meaning and asks for the word.
  kind: 'check' | 'word'
  text: LocalizedText
  options: { id: string; text: LocalizedText }[]
  answer: string
  why?: LocalizedText
  // The lesson's code, only when the question asks about it.
  code?: string
}

// One line of the "Review these" list: a lesson and how many of its questions were missed.
export type ReviewItem = { lessonId: string; missed: number }

export const REFRESHER_LESSONS_NEEDED = 3
export const REFRESHER_CHECK_COUNT = 7
export const REFRESHER_WORD_COUNT = 3

export function getFinishedLessons(lessons: Lesson[], progress: Progress): Lesson[] {
  return lessons.filter((lesson) =>
    isFinished(getMastery(progress.lessons[lesson.id], getLessonParts(lesson))),
  )
}

// With only one or two lessons it would not be a mix, just the same Check again.
export function canRefresh(finishedLessons: Lesson[]): boolean {
  return finishedLessons.length >= REFRESHER_LESSONS_NEEDED
}

// Many Check questions bring their own example, and then the lesson's code next to them only confuses.
// A question is about the code when it says "above" or names the function in it.
export function isAboutCode(question: LocalizedText, code: string): boolean {
  if (/\babove\b/i.test(question.en)) return true
  const functionName = code.match(/function\s+(\w+)/)?.[1]
  return functionName !== undefined && question.en.includes(functionName)
}

// Takes one question from each lesson before taking a second one from any lesson,
// so a round touches as many lessons as it can.
function pickCheckQuestions(lessons: Lesson[], random: () => number): RefresherQuestion[] {
  const lessonsInRandomOrder = shuffle(lessons, random).map((lesson) => ({
    lesson,
    questions: shuffle(lesson.check, random),
  }))
  const mostQuestions = Math.max(0, ...lessons.map((lesson) => lesson.check.length))

  const picked: RefresherQuestion[] = []
  for (let turn = 0; turn < mostQuestions; turn++) {
    for (const { lesson, questions } of lessonsInRandomOrder) {
      const question = questions[turn]
      if (question === undefined) continue
      const code = lesson.tracer?.code
      picked.push({
        lessonId: lesson.id,
        kind: 'check',
        text: question.question,
        options: shuffle(question.options, random),
        answer: question.answer,
        why: question.why,
        code: code !== undefined && isAboutCode(question.question, code) ? code : undefined,
      })
    }
  }
  return picked.slice(0, REFRESHER_CHECK_COUNT)
}

function pickWordQuestions(
  lessons: Lesson[],
  progress: Progress,
  random: () => number,
): RefresherQuestion[] {
  const words = collectPracticeWords(lessons, progress)
  return buildPracticeQuestions(words, random, REFRESHER_WORD_COUNT).flatMap(({ word, options }) => {
    // The first lesson with this word is also the one whose meaning is shown.
    const source = lessons.find((lesson) =>
      lesson.glossary?.some((entry) => entry.term === word.term),
    )
    if (source === undefined) return []
    return [
      {
        lessonId: source.id,
        kind: 'word' as const,
        text: { en: word.en, tl: word.tl },
        options: options.map((term) => ({ id: term, text: { en: term, tl: term } })),
        answer: word.term,
      },
    ]
  })
}

// A new mix every round. `random` gives a number from 0 up to (not including) 1; pass Math.random in the app.
export function buildRefresher(
  lessons: Lesson[],
  progress: Progress,
  random: () => number,
): RefresherQuestion[] {
  const finished = getFinishedLessons(lessons, progress)
  if (!canRefresh(finished)) return []
  return shuffle(
    [...pickCheckQuestions(finished, random), ...pickWordQuestions(finished, progress, random)],
    random,
  )
}

// answers[i] is the option id picked for question i. The lesson with the most misses comes first.
export function getReviewList(
  questions: Pick<RefresherQuestion, 'lessonId' | 'answer'>[],
  answers: (string | null)[],
): ReviewItem[] {
  const missedByLesson = new Map<string, number>()
  questions.forEach((question, index) => {
    if (isCorrectAnswer(question, answers[index] ?? null)) return
    missedByLesson.set(question.lessonId, (missedByLesson.get(question.lessonId) ?? 0) + 1)
  })
  return [...missedByLesson]
    .map(([lessonId, missed]) => ({ lessonId, missed }))
    .sort((a, b) => b.missed - a.missed)
}
