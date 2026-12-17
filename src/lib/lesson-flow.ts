import type { LessonChoice } from './lesson'
import { isCheckPassed } from './mastery'
import type { LessonProgress } from './progress'

// There is no separate task step: the task question sits at the bottom of the Explain step.
export type LessonStep = 'picture' | 'explain' | 'trace' | 'debug' | 'build' | 'practice' | 'check'

// Which optional parts this lesson has. Small flags, so we do not need the whole lesson file.
export type LessonStepParts = {
  hasTracer: boolean
  hasExercise: boolean
  hasBugCheck: boolean
  hasPractice: boolean
}

// The steps this lesson has, in learning order. A step the lesson does not have is left out.
// Reading comes before writing: trace and debug (read and spot) come before build (write).
// Practice is a warm-up with new examples, right before the scored Check.
export function getLessonSteps(parts: LessonStepParts): LessonStep[] {
  const steps: LessonStep[] = ['picture', 'explain']
  if (parts.hasTracer) steps.push('trace')
  if (parts.hasBugCheck) steps.push('debug')
  if (parts.hasExercise) steps.push('build')
  if (parts.hasPractice) steps.push('practice')
  steps.push('check')
  return steps
}

// Both stop at the ends instead of going past them. They take the list, because it differs per lesson.
export function nextStep(steps: LessonStep[], step: LessonStep): LessonStep {
  const index = steps.indexOf(step)
  return steps[Math.min(index + 1, steps.length - 1)]
}

export function previousStep(steps: LessonStep[], step: LessonStep): LessonStep {
  const index = steps.indexOf(step)
  return steps[Math.max(index - 1, 0)]
}

// Only steps with a saved fact can be done. Picture, Trace and Practice save nothing, so they are never marked.
export function isStepDone(step: LessonStep, entry: LessonProgress | undefined): boolean {
  switch (step) {
    case 'explain':
      return entry?.taskPassed === true
    case 'build':
      return entry?.exerciseSolved === true
    case 'check':
      return isCheckPassed(entry?.checkBestScore ?? 0)
    case 'debug':
      return entry?.bugCheckExplained === true
    default:
      return false
  }
}

export function isCorrectAnswer(choice: Pick<LessonChoice, 'answer'>, selectedId: string | null): boolean {
  return selectedId !== null && selectedId === choice.answer
}
