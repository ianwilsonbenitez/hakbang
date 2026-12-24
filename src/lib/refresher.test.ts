import { describe, expect, it } from 'vitest'
import type { Lesson } from './lesson'
import { emptyProgress, type Progress } from './progress'
import {
  REFRESHER_CHECK_COUNT,
  REFRESHER_WORD_COUNT,
  buildRefresher,
  canRefresh,
  getFinishedLessons,
  getReviewList,
  isAboutCode,
} from './refresher'

const random = () => 0.4

function text(value: string) {
  return { en: value, tl: `${value} (tl)` }
}

// Only the fields the refresher reads. No exercise and no bug check, so the task and the check finish a lesson.
function makeLesson(id: string, terms: string[] = [], code?: string): Lesson {
  return {
    id,
    glossary: terms.map((term) => ({ term, ...text(`meaning ${terms.indexOf(term)} in ${id}`) })),
    check: [1, 2, 3].map((number) => ({
      question: text(`${id} question ${number} about the code above`),
      options: [
        { id: 'a', text: text('right') },
        { id: 'b', text: text('wrong') },
      ],
      answer: 'a',
      why: text(`${id} why ${number}`),
    })),
    tracer: code === undefined ? undefined : { code },
  } as unknown as Lesson
}

function finishedProgress(...lessonIds: string[]): Progress {
  const progress = emptyProgress()
  for (const id of lessonIds) progress.lessons[id] = { taskPassed: true, checkBestScore: 2 }
  return progress
}

describe('getFinishedLessons', () => {
  it('keeps only lessons with all levels done', () => {
    const progress = finishedProgress('one')
    progress.lessons.two = { taskPassed: true }
    const lessons = [makeLesson('one'), makeLesson('two'), makeLesson('three')]
    expect(getFinishedLessons(lessons, progress).map((lesson) => lesson.id)).toEqual(['one'])
  })
})

describe('canRefresh', () => {
  it('needs 3 finished lessons', () => {
    expect(canRefresh([makeLesson('one'), makeLesson('two')])).toBe(false)
    expect(canRefresh([makeLesson('one'), makeLesson('two'), makeLesson('three')])).toBe(true)
  })
})

describe('isAboutCode', () => {
  const code = 'function addFee(price) {\n  return price + 50\n}'

  it('is true when the question names the function or says above', () => {
    expect(isAboutCode(text('What does addFee(10) return?'), code)).toBe(true)
    expect(isAboutCode(text('Look at the 3 steps above.'), 'Boil water\nPour')).toBe(true)
  })

  it('is false when the question brings its own example', () => {
    expect(isAboutCode(text('What does addPages(12) return?'), code)).toBe(false)
    expect(isAboutCode(text('What is inside the box now?'), 'let fee = 60')).toBe(false)
  })
})

describe('buildRefresher', () => {
  const lessons = [
    makeLesson('one', ['apple', 'mango'], 'return 1'),
    makeLesson('two', ['guava', 'papaya']),
    makeLesson('three', ['banana']),
    makeLesson('four', ['durian']),
  ]
  const progress = finishedProgress('one', 'two', 'three')

  it('is empty while the refresher is locked', () => {
    expect(buildRefresher(lessons, finishedProgress('one', 'two'), random)).toEqual([])
  })

  it('mixes 7 check questions and 3 words', () => {
    const questions = buildRefresher(lessons, progress, random)
    expect(questions.filter((q) => q.kind === 'check')).toHaveLength(REFRESHER_CHECK_COUNT)
    expect(questions.filter((q) => q.kind === 'word')).toHaveLength(REFRESHER_WORD_COUNT)
  })

  it('uses only finished lessons', () => {
    const ids = buildRefresher(lessons, progress, random).map((q) => q.lessonId)
    expect(ids).not.toContain('four')
  })

  it('never asks the same question twice', () => {
    const texts = buildRefresher(lessons, progress, random).map((q) => q.text.en)
    expect(new Set(texts).size).toBe(texts.length)
  })

  it('takes a question from every lesson before a second one from the same lesson', () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => makeLesson(id))
    const questions = buildRefresher(many, finishedProgress(...many.map((l) => l.id)), random)
    expect(new Set(questions.map((q) => q.lessonId)).size).toBe(7)
  })

  it('gives every question exactly one right option', () => {
    for (const question of buildRefresher(lessons, progress, random)) {
      expect(question.options.filter((option) => option.id === question.answer)).toHaveLength(1)
    }
  })

  it('shows the lesson code with a check question, when the lesson has code', () => {
    const checks = buildRefresher(lessons, progress, random).filter((q) => q.kind === 'check')
    for (const question of checks) {
      expect(question.code).toBe(question.lessonId === 'one' ? 'return 1' : undefined)
    }
  })

  it('hides the lesson code when the question brings its own example', () => {
    const withCode = ['one', 'two', 'three'].map((id) => {
      const lesson = makeLesson(id, [], 'return 1')
      lesson.check[0].question = text(`${id} brings its own example`)
      return lesson
    })
    // 9 questions for 7 places, so at least one of the 3 changed ones is always in the round.
    const questions = buildRefresher(withCode, progress, random)
    const ownExample = questions.filter((q) => q.text.en.includes('own example'))
    expect(ownExample.length).toBeGreaterThan(0)
    for (const question of ownExample) expect(question.code).toBeUndefined()
  })

  it('links a word to the lesson its meaning came from', () => {
    const words = buildRefresher(lessons, progress, random).filter((q) => q.kind === 'word')
    for (const question of words) expect(question.text.en).toContain(`in ${question.lessonId}`)
  })

  it('still works when the finished lessons have too few words', () => {
    const noWords = [makeLesson('one'), makeLesson('two'), makeLesson('three')]
    const questions = buildRefresher(noWords, progress, random)
    expect(questions).toHaveLength(REFRESHER_CHECK_COUNT)
  })
})

describe('getReviewList', () => {
  const questions = [
    { lessonId: 'one', answer: 'a' },
    { lessonId: 'two', answer: 'a' },
    { lessonId: 'two', answer: 'b' },
    { lessonId: 'three', answer: 'a' },
  ]

  it('is empty when every answer is right', () => {
    expect(getReviewList(questions, ['a', 'a', 'b', 'a'])).toEqual([])
  })

  it('lists each missed lesson once, most misses first', () => {
    expect(getReviewList(questions, ['x', 'x', 'x', 'a'])).toEqual([
      { lessonId: 'two', missed: 2 },
      { lessonId: 'one', missed: 1 },
    ])
  })

  it('counts a question without an answer as missed', () => {
    expect(getReviewList(questions, ['a', 'a', 'b', null])).toEqual([{ lessonId: 'three', missed: 1 }])
  })
})
