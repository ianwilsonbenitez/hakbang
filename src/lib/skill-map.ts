import type { en } from '../i18n/en'
import type { Lesson } from './lesson'
import type { LessonParts, Mastery } from './mastery'
import type { Progress } from './progress'
import { getMastery, isFinished } from './mastery'

export type SkillColumn = 'foundations' | 'javascript' | 'debugging' | 'react' | 'toolkit'

export type NodeStatus = 'comingSoon' | 'notStarted' | 'inProgress' | 'finished'

export type SkillNode = {
  id: string
  column: SkillColumn
  // A key of en.ts, so the title comes from the language files and not from here.
  titleKey: keyof typeof en
  // null means the lesson is not written yet, so the node says "Coming soon".
  lessonId: string | null
}

// Beginner order: each lesson uses only ideas from the lessons before it.
// The first unfinished node is suggested next, so this order guides the learner.
export const SKILL_NODES: SkillNode[] = [
  // The very first lesson: how code is read, and how to use Hakbang itself.
  {
    id: 'what-is-code',
    column: 'foundations',
    titleKey: 'nodeWhatIsCode',
    lessonId: 'unit-00-what-is-code',
  },
  {
    id: 'values-and-variables',
    column: 'foundations',
    titleKey: 'nodeValuesAndVariables',
    lessonId: 'unit-00a-values-and-variables',
  },
  {
    id: 'function-and-return',
    column: 'foundations',
    titleKey: 'nodeFunctionAndReturn',
    lessonId: 'unit-00b-function-and-return',
  },
  {
    id: 'comparing-with-equals',
    column: 'foundations',
    titleKey: 'nodeComparingWithEquals',
    lessonId: 'unit-02-isbugline',
  },
  // if / else on its own first; the order of several ifs comes after.
  {
    id: 'if-and-else',
    column: 'javascript',
    titleKey: 'nodeIfAndElse',
    lessonId: 'unit-08-if-else',
  },
  {
    id: 'comparing-numbers',
    column: 'javascript',
    titleKey: 'nodeComparingNumbers',
    lessonId: 'unit-09-comparisons',
  },
  // After comparisons, because && and || join two comparisons into one condition.
  {
    id: 'and-or-not',
    column: 'javascript',
    titleKey: 'nodeAndOrNot',
    lessonId: 'unit-10-and-or-not',
  },
  // Before how-web-apps-work, because its exercise reads result.verified with the dot.
  {
    id: 'objects-and-dot',
    column: 'javascript',
    titleKey: 'nodeObjectsAndDot',
    lessonId: 'unit-11-objects-and-dot',
  },
  // After the dot, because items.length reads a value with the dot.
  {
    id: 'lists',
    column: 'javascript',
    titleKey: 'nodeLists',
    lessonId: 'unit-12-lists',
  },
  // After lists, because a loop reads items[i] for each position up to .length.
  {
    id: 'loops',
    column: 'javascript',
    titleKey: 'nodeLoops',
    lessonId: 'unit-13-loops',
  },
  // After if / else, === and the dot, because its exercise, tracer and bug check use them.
  {
    id: 'how-web-apps-work',
    column: 'javascript',
    titleKey: 'nodeHowWebAppsWork',
    lessonId: 'unit-01-how-web-apps-work',
  },
  // Before the ternary, because ? : is a short if.
  {
    id: 'decisions-in-code',
    column: 'javascript',
    titleKey: 'nodeDecisionsInCode',
    lessonId: 'unit-07-getnodestatus',
  },
  {
    id: 'choosing-with-ternary',
    column: 'javascript',
    titleKey: 'nodeChoosingWithTernary',
    lessonId: 'unit-03-parselanguage',
  },
  {
    id: 'ceiling-with-math-min',
    column: 'javascript',
    titleKey: 'nodeCeilingWithMathMin',
    lessonId: 'unit-04-unlocknexthint',
  },
  {
    id: 'best-with-math-max',
    column: 'javascript',
    titleKey: 'nodeBestWithMathMax',
    lessonId: 'unit-05-markcheckscore',
  },
  {
    id: 'checking-a-list-with-some',
    column: 'javascript',
    titleKey: 'nodeCheckingListWithSome',
    lessonId: 'unit-06-isacceptedanswer',
  },
  // After objects, lists and the dot, because JSON is an object or a list written as text.
  {
    id: 'what-is-json',
    column: 'javascript',
    titleKey: 'nodeWhatIsJson',
    lessonId: 'unit-16-what-is-json',
  },
  { id: 'spot-the-bug', column: 'debugging', titleKey: 'nodeSpotTheBug', lessonId: null },
  // The tools behind every session (item 37). Git first, because the others build on commits.
  { id: 'toolkit-git', column: 'toolkit', titleKey: 'nodeToolkitGit', lessonId: 'unit-14-git-commit' },
  { id: 'toolkit-github', column: 'toolkit', titleKey: 'nodeToolkitGithub', lessonId: null },
  { id: 'toolkit-npm', column: 'toolkit', titleKey: 'nodeToolkitNpm', lessonId: 'unit-15-npm-scripts' },
  { id: 'toolkit-testing', column: 'toolkit', titleKey: 'nodeToolkitTesting', lessonId: null },
]

// The four columns, left to right (top to bottom on a phone), then the toolkit.
// `wide` puts a column in its own full-width row under the others.
export const SKILL_COLUMNS: { id: SkillColumn; titleKey: keyof typeof en; wide?: boolean }[] = [
  { id: 'foundations', titleKey: 'columnFoundations' },
  { id: 'javascript', titleKey: 'columnJavascript' },
  { id: 'debugging', titleKey: 'columnDebugging' },
  { id: 'react', titleKey: 'columnReact' },
  { id: 'toolkit', titleKey: 'columnToolkit', wide: true },
]

export function getNodesInColumn(column: SkillColumn): SkillNode[] {
  return SKILL_NODES.filter((node) => node.column === column)
}

// Turns a whole lesson into the two small flags that getMastery needs.
export function getLessonParts(lesson: Lesson): LessonParts {
  return {
    hasExercise: lesson.exercise !== undefined,
    hasBugCheck: lesson.bugCheck !== undefined,
  }
}

// The status of a node on the skill map. The questions are asked in this order,
// and the first one that fits decides the answer:
//   1. the node has no lesson yet            -> 'comingSoon'
//   2. all three pips are on                 -> 'finished'
//   3. some pips are on, but not all of them -> 'inProgress'
//   4. nothing else fits (no pip is on)      -> 'notStarted'
export function getNodeStatus(node: SkillNode, progress: Progress, parts: LessonParts): NodeStatus {
  if (node.lessonId === null) {
    return 'comingSoon'
  }

  const entry = progress.lessons[node.lessonId]
  const mastery = getMastery(entry, parts)

  if (isFinished(mastery)) {
    return 'finished'
  }

  if (mastery.understands || mastery.builds || mastery.debugs) {
    return 'inProgress'
  }

  return 'notStarted'
}

// A node without a lesson, or a lesson that is missing from the library, has no optional parts.
const NO_PARTS: LessonParts = { hasExercise: false, hasBugCheck: false }

export function getNodeParts(node: SkillNode, partsByLessonId: Record<string, LessonParts>): LessonParts {
  if (node.lessonId === null) return NO_PARTS
  return partsByLessonId[node.lessonId] ?? NO_PARTS
}

// What the big button in the selected-skill panel says. A coming-soon node has no button.
export type LessonAction = 'start' | 'continue' | 'review'

export function getLessonAction(status: NodeStatus): LessonAction | null {
  if (status === 'comingSoon') return null
  if (status === 'notStarted') return 'start'
  if (status === 'inProgress') return 'continue'
  return 'review'
}

// How many of the three pips are on, for the small "2 of 3" text under the pips.
export function countLevelsDone(mastery: Mastery): number {
  return [mastery.understands, mastery.builds, mastery.debugs].filter((on) => on).length
}

// "You are here" (item 31): the first lesson in SKILL_NODES order that is not finished yet.
// Nothing when every lesson is finished, or when no node has a lesson.
export function getNextNode(
  nodes: SkillNode[],
  progress: Progress,
  partsByLessonId: Record<string, LessonParts>,
): SkillNode | undefined {
  return nodes.find(
    (node) =>
      node.lessonId !== null &&
      getNodeStatus(node, progress, getNodeParts(node, partsByLessonId)) !== 'finished',
  )
}

// The skill the panel shows before the learner taps one: the next lesson,
// so "Continue lesson" is one tap away. If every lesson is finished,
// the first lesson. If no node has a lesson, nothing.
export function getDefaultSelectedNode(
  nodes: SkillNode[],
  progress: Progress,
  partsByLessonId: Record<string, LessonParts>,
): SkillNode | undefined {
  return (
    getNextNode(nodes, progress, partsByLessonId) ?? nodes.find((node) => node.lessonId !== null)
  )
}
