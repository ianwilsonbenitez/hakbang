import { describe, expect, it } from 'vitest'
import { getLessonSteps, isCorrectAnswer, isStepDone, nextStep, previousStep } from './lesson-flow'

const allParts = { hasTracer: true, hasExercise: true, hasBugCheck: true, hasPractice: true }
const noParts = { hasTracer: false, hasExercise: false, hasBugCheck: false, hasPractice: false }

describe('getLessonSteps', () => {
  it('gives all seven steps in order for a lesson with every part: read and debug before building', () => {
    expect(getLessonSteps(allParts)).toEqual([
      'picture',
      'explain',
      'trace',
      'debug',
      'build',
      'practice',
      'check',
    ])
  })

  it('gives only the three basic steps when there are no optional parts', () => {
    expect(getLessonSteps(noParts)).toEqual(['picture', 'explain', 'check'])
  })

  it('leaves out only the steps the lesson does not have', () => {
    expect(getLessonSteps({ ...noParts, hasTracer: true })).toEqual(['picture', 'explain', 'trace', 'check'])
    expect(getLessonSteps({ ...noParts, hasExercise: true })).toEqual(['picture', 'explain', 'build', 'check'])
    expect(getLessonSteps({ ...noParts, hasBugCheck: true })).toEqual(['picture', 'explain', 'debug', 'check'])
    expect(getLessonSteps({ ...noParts, hasPractice: true })).toEqual(['picture', 'explain', 'practice', 'check'])
  })

  it('puts practice right before the scored check', () => {
    const steps = getLessonSteps(allParts)
    expect(steps.indexOf('practice')).toBe(steps.indexOf('check') - 1)
  })

  it('has no separate task step: the task sits on the Explain step', () => {
    expect(getLessonSteps(allParts)).not.toContain('task')
  })
})

describe('nextStep', () => {
  const steps = getLessonSteps(noParts)

  it('goes forward one step at a time', () => {
    expect(nextStep(steps, 'picture')).toBe('explain')
    expect(nextStep(steps, 'explain')).toBe('check')
  })

  it('stays on the last step of a short list', () => {
    expect(nextStep(steps, 'check')).toBe('check')
  })
})

describe('previousStep', () => {
  const steps = getLessonSteps(allParts)

  it('goes back one step at a time', () => {
    expect(previousStep(steps, 'debug')).toBe('trace')
    expect(previousStep(steps, 'explain')).toBe('picture')
  })

  it('stays on the first step when going back', () => {
    expect(previousStep(steps, 'picture')).toBe('picture')
  })
})

describe('isStepDone', () => {
  it('is false for every step when nothing is saved', () => {
    for (const step of getLessonSteps(allParts)) {
      expect(isStepDone(step, undefined)).toBe(false)
    }
  })

  it('explain follows taskPassed, because the task sits on the Explain step', () => {
    expect(isStepDone('explain', { taskPassed: true })).toBe(true)
    expect(isStepDone('explain', { taskPassed: false })).toBe(false)
  })

  it('build follows exerciseSolved', () => {
    expect(isStepDone('build', { exerciseSolved: true })).toBe(true)
    expect(isStepDone('build', {})).toBe(false)
  })

  it('check is done only at the pass score', () => {
    expect(isStepDone('check', { checkBestScore: 1 })).toBe(false)
    expect(isStepDone('check', { checkBestScore: 2 })).toBe(true)
  })

  it('debug follows bugCheckExplained, not only finding the bug', () => {
    expect(isStepDone('debug', { bugCheckPassed: true })).toBe(false)
    expect(isStepDone('debug', { bugCheckPassed: true, bugCheckExplained: true })).toBe(true)
  })

  it('picture and trace are never done', () => {
    const full = { taskPassed: true, exerciseSolved: true, checkBestScore: 3 }
    expect(isStepDone('picture', full)).toBe(false)
    expect(isStepDone('trace', full)).toBe(false)
  })
})

describe('isCorrectAnswer', () => {
  const choice = { answer: 'b' }

  it('is true only for the right option', () => {
    expect(isCorrectAnswer(choice, 'b')).toBe(true)
    expect(isCorrectAnswer(choice, 'a')).toBe(false)
  })

  it('is false when nothing is selected', () => {
    expect(isCorrectAnswer(choice, null)).toBe(false)
  })
})
