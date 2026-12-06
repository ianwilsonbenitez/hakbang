// The Explain step shows one paragraph at a time, so a beginner meets one idea at a time.

// How many paragraphs show when the Explain step opens.
// A learner who already passed the task sees all of them at once.
export function firstShownCount(total: number, taskPassed: boolean): number {
  if (taskPassed) return total
  return Math.min(1, total)
}

// One more paragraph, but never more than the lesson has.
export function showNextParagraph(shown: number, total: number): number {
  return Math.min(shown + 1, total)
}

export function allParagraphsShown(shown: number, total: number): boolean {
  return shown >= total
}
