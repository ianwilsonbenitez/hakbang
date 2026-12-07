import { describe, expect, it } from 'vitest'
import type { Lesson } from './lesson'
import {
  PRACTICE_OPTION_COUNT,
  buildPracticeQuestions,
  canPractice,
  collectPracticeWords,
  isPracticeAnswerRight,
  isSafeWrongOption,
  type PracticeWord,
} from './practice'
import { emptyProgress, type Progress } from './progress'

// Practice only reads the id and the glossary, so the other lesson fields can be left out here.
function lessonWithWords(id: string, terms: string[]): Lesson {
  const glossary = terms.map((term) => ({ term, en: `meaning of ${term}`, tl: `ibig sabihin ng ${term}` }))
  return { id, glossary } as unknown as Lesson
}

function startedProgress(...lessonIds: string[]): Progress {
  const progress = emptyProgress()
  for (const id of lessonIds) progress.lessons[id] = { taskPassed: true }
  return progress
}

function words(...terms: string[]): PracticeWord[] {
  return terms.map((term) => ({ term, en: `meaning of ${term}`, tl: `ibig sabihin ng ${term}` }))
}

describe('collectPracticeWords', () => {
  it('uses only the words of lessons that were started', () => {
    const lessons = [lessonWithWords('a', ['value', 'variable']), lessonWithWords('b', ['return'])]
    const result = collectPracticeWords(lessons, startedProgress('a'))
    expect(result.map((word) => word.term)).toEqual(['value', 'variable'])
  })

  it('gives nothing when no lesson was started', () => {
    const lessons = [lessonWithWords('a', ['value'])]
    expect(collectPracticeWords(lessons, emptyProgress())).toEqual([])
  })

  it('keeps each word once, with the meaning from the first lesson', () => {
    const lessons = [lessonWithWords('a', ['if', 'value']), lessonWithWords('b', ['If ', 'return'])]
    const result = collectPracticeWords(lessons, startedProgress('a', 'b'))
    expect(result.map((word) => word.term)).toEqual(['if', 'value', 'return'])
    expect(result[0].en).toBe('meaning of if')
  })

  it('handles a started lesson that has no glossary', () => {
    const lesson = { id: 'a' } as unknown as Lesson
    expect(collectPracticeWords([lesson], startedProgress('a'))).toEqual([])
  })
})

describe('canPractice', () => {
  it('needs at least 4 words: 1 right and 3 wrong options', () => {
    expect(canPractice(words('a', 'b', 'c'))).toBe(false)
    expect(canPractice(words('a', 'b', 'c', 'd'))).toBe(true)
  })
})

describe('buildPracticeQuestions', () => {
  const pool = words('value', 'variable', 'return', 'if', 'else', 'function', 'string')

  it('gives no questions when there are too few words', () => {
    expect(buildPracticeQuestions(words('a', 'b', 'c'), Math.random)).toEqual([])
  })

  it('asks 5 different words by default', () => {
    const questions = buildPracticeQuestions(pool, Math.random)
    expect(questions).toHaveLength(5)
    const asked = questions.map((question) => question.word.term)
    expect(new Set(asked).size).toBe(5)
  })

  it('asks fewer questions when there are fewer words than that', () => {
    expect(buildPracticeQuestions(pool.slice(0, 4), Math.random)).toHaveLength(4)
  })

  it('gives every question 4 different options with the right word exactly once', () => {
    // Many runs, because the mix is random each time.
    for (let run = 0; run < 50; run++) {
      for (const question of buildPracticeQuestions(pool, Math.random)) {
        expect(question.options).toHaveLength(PRACTICE_OPTION_COUNT)
        expect(new Set(question.options).size).toBe(PRACTICE_OPTION_COUNT)
        expect(question.options.filter((term) => term === question.word.term)).toHaveLength(1)
        for (const term of question.options) {
          expect(pool.map((word) => word.term)).toContain(term)
        }
      }
    }
  })

  it('does not change the list of words that was passed in', () => {
    const before = pool.map((word) => word.term)
    buildPracticeQuestions(pool, Math.random)
    expect(pool.map((word) => word.term)).toEqual(before)
  })
})

describe('isSafeWrongOption', () => {
  const [ifWord, ifReturn, value] = words('if', 'if / return', 'value')

  it('rejects a word that overlaps the right word', () => {
    expect(isSafeWrongOption(ifWord, ifReturn)).toBe(false)
    expect(isSafeWrongOption(ifReturn, ifWord)).toBe(false)
  })

  it('rejects a word that is written inside the meaning', () => {
    const minVsMax = { term: 'Math.min vs Math.max', en: 'Math.min picks the smaller.', tl: '...' }
    const mathMin = { term: 'Math.min', en: 'Gives back the smaller number.', tl: '...' }
    expect(isSafeWrongOption(minVsMax, mathMin)).toBe(false)
  })

  it('accepts a word that has nothing to do with the right word', () => {
    expect(isSafeWrongOption(ifWord, value)).toBe(true)
  })
})

describe('buildPracticeQuestions with overlapping words', () => {
  it('skips a word that does not have 3 safe wrong options', () => {
    // "if" overlaps two others, so it has only 2 safe wrong options and is never asked.
    const pool = words('if', 'if / return', 'if (isOpen)', 'value', 'number')
    for (let run = 0; run < 30; run++) {
      const questions = buildPracticeQuestions(pool, Math.random)
      expect(questions.map((question) => question.word.term)).not.toContain('if')
      for (const question of questions) {
        const wrong = pool.filter(
          (word) => word.term !== question.word.term && question.options.includes(word.term),
        )
        for (const other of wrong) expect(isSafeWrongOption(question.word, other)).toBe(true)
      }
    }
  })
})

describe('isPracticeAnswerRight', () => {
  const question = { word: words('return')[0], options: ['value', 'return', 'if', 'else'] }

  it('is right only for the word whose meaning is shown', () => {
    expect(isPracticeAnswerRight(question, 'return')).toBe(true)
    expect(isPracticeAnswerRight(question, 'value')).toBe(false)
  })
})
