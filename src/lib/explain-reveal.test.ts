import { describe, expect, it } from 'vitest'
import { allParagraphsShown, firstShownCount, showNextParagraph } from './explain-reveal'

describe('firstShownCount', () => {
  it('starts with one paragraph for a new learner', () => {
    expect(firstShownCount(4, false)).toBe(1)
  })

  it('shows every paragraph when the task was already passed', () => {
    expect(firstShownCount(4, true)).toBe(4)
  })

  it('shows nothing when the lesson has no paragraphs', () => {
    expect(firstShownCount(0, false)).toBe(0)
  })
})

describe('showNextParagraph', () => {
  it('adds one paragraph at a time: 1, 2, 3, 4', () => {
    expect(showNextParagraph(1, 4)).toBe(2)
    expect(showNextParagraph(2, 4)).toBe(3)
    expect(showNextParagraph(3, 4)).toBe(4)
  })

  it('stops at the last paragraph', () => {
    expect(showNextParagraph(4, 4)).toBe(4)
  })
})

describe('allParagraphsShown', () => {
  it('is false while paragraphs are still hidden', () => {
    expect(allParagraphsShown(2, 4)).toBe(false)
  })

  it('is true once the last paragraph shows', () => {
    expect(allParagraphsShown(4, 4)).toBe(true)
  })

  it('is true for a one-paragraph lesson from the start', () => {
    expect(allParagraphsShown(firstShownCount(1, false), 1)).toBe(true)
  })
})
