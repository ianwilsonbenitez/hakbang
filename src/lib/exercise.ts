import type { LocalizedText } from './language'

// The lesson file always has exactly 3 hints (see docs/lesson-schema.md).
export const MAX_HINTS = 3

// Trims the ends and squeezes repeated spaces, so "result.verified   ===  true " still matches.
export function normalizeAnswer(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

const OPERATOR_CHARS = '=<>!&|+-*/%'

function isWordChar(char: string): boolean {
  return /\w/.test(char)
}

// A space only matters between two words ("return true") or two operator
// characters ("= =" is not "=="). Every other space can go: "days <= 30" and
// "days<=30" mean the same thing.
function isSpaceNeeded(before: string, after: string): boolean {
  if (isWordChar(before) && isWordChar(after)) return true
  return OPERATOR_CHARS.includes(before) && OPERATOR_CHARS.includes(after)
}

// The form two answers are compared in, so a beginner is not marked wrong for
// spacing, ' versus ", or a final ; that does not change what the code means.
export function answerKey(text: string): string {
  const squeezed = normalizeAnswer(text)
    .replace(/'/g, '"')
    .replace(/[\s;]+$/, '')
  let key = ''
  for (let i = 0; i < squeezed.length; i++) {
    const char = squeezed[i]
    if (char === ' ' && !isSpaceNeeded(squeezed[i - 1], squeezed[i + 1])) continue
    key += char
  }
  return key
}

export function isAcceptedAnswer(acceptedAnswers: string[], answer: string): boolean {
  const key = answerKey(answer)
  if (key === '') return false
  return acceptedAnswers.some((accepted) => answerKey(accepted) === key)
}

// Hints unlock in order: 0 -> 1 -> 2 -> 3, and stop at 3.
export function unlockNextHint(hintsUsed: number): number {
  return Math.min(hintsUsed + 1, MAX_HINTS)
}

// Only the hints already unlocked. Hint 2 can never show before hint 1.
export function visibleHints(hints: LocalizedText[], hintsUsed: number): LocalizedText[] {
  return hints.slice(0, hintsUsed)
}

export function canUnlockMoreHints(hintsUsed: number): boolean {
  return hintsUsed < MAX_HINTS
}

// The blank the learner fills in. Lesson code marks it with four underscores.
export const BLANK = '____'

export type SplitCode = { before: string; after: string }

// Cuts the code at the first blank, so the app can put the answer in its place.
// Returns null when the code has no blank.
export function splitAtBlank(code: string): SplitCode | null {
  const blankStart = code.indexOf(BLANK)
  if (blankStart === -1) return null
  return {
    before: code.slice(0, blankStart),
    after: code.slice(blankStart + BLANK.length),
  }
}

// What goes in the blank once the exercise is solved: the learner's own answer
// if they just typed it, otherwise the lesson's first accepted answer
// (for example after closing and reopening the app).
export function answerToShow(
  justSolved: boolean,
  typedAnswer: string,
  acceptedAnswers: string[],
): string {
  return justSolved ? normalizeAnswer(typedAnswer) : acceptedAnswers[0]
}
