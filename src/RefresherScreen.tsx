import { useEffect, useRef, useState } from 'react'
import { CodeLines } from './CodeLines'
import { useLanguage } from './language-context'
import { scoreCheck } from './lib/check'
import { pick } from './lib/language'
import type { Lesson } from './lib/lesson'
import { isCorrectAnswer } from './lib/lesson-flow'
import type { Progress } from './lib/progress'
import {
  REFRESHER_LESSONS_NEEDED,
  buildRefresher,
  canRefresh,
  getFinishedLessons,
  getReviewList,
  type ReviewItem,
} from './lib/refresher'

const secondaryButtonClass =
  'min-h-11 rounded-md border border-border-strong bg-surface px-4 font-semibold text-accent disabled:opacity-50'

const primaryButtonClass = 'min-h-11 rounded-md bg-accent px-4 font-semibold text-bg'

type ReviewListProps = {
  items: ReviewItem[]
  lessons: Lesson[]
  onOpenLesson: (lessonId: string) => void
}

function ReviewList({ items, lessons, onOpenLesson }: ReviewListProps) {
  const { language, t } = useLanguage()
  return (
    <div>
      <h3 className="font-mono text-xs uppercase tracking-wider text-text-subtle">
        {t.refresherReviewTitle}
      </h3>
      <ul className="mt-3 space-y-3">
        {items.map((item) => {
          const lesson = lessons.find((candidate) => candidate.id === item.lessonId)
          if (lesson === undefined) return null
          const title = pick(lesson.title, language)
          return (
            <li
              key={item.lessonId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface-raised p-3"
            >
              <span className="min-w-0">
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-text-muted">
                  {t.refresherMissedLabel}: {item.missed}
                </span>
              </span>
              <button
                type="button"
                aria-label={`${t.refresherOpen}: ${title}`}
                onClick={() => onOpenLesson(item.lessonId)}
                className={secondaryButtonClass}
              >
                {t.refresherOpen}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

type RefresherCardProps = {
  lessons: Lesson[]
  progress: Progress
  // What the last round said to review. Kept until the next round, so every lesson on it can be opened.
  reviewList: ReviewItem[]
  onStart: () => void
  onOpenLesson: (lessonId: string) => void
}

// The card on the skill map. Amber, like the other review card.
export function RefresherCard({
  lessons,
  progress,
  reviewList,
  onStart,
  onOpenLesson,
}: RefresherCardProps) {
  const { t } = useLanguage()
  const finishedLessons = getFinishedLessons(lessons, progress)
  return (
    <section className="mt-6 rounded-xl border border-review bg-surface p-5">
      <h2 className="font-mono text-xs uppercase tracking-wider text-review">{t.refresherTitle}</h2>
      {canRefresh(finishedLessons) ? (
        <>
          <p className="mt-2 text-text-muted">{t.refresherIntro}</p>
          <button type="button" onClick={onStart} className={`${primaryButtonClass} mt-4`}>
            {t.refresherStart}
          </button>
          {reviewList.length > 0 && (
            <div className="mt-5">
              <ReviewList items={reviewList} lessons={lessons} onOpenLesson={onOpenLesson} />
            </div>
          )}
        </>
      ) : (
        <p className="mt-2 text-text-muted">
          {t.refresherLocked} ({finishedLessons.length} {t.checkOf} {REFRESHER_LESSONS_NEEDED})
        </p>
      )}
    </section>
  )
}

type RefresherScreenProps = {
  lessons: Lesson[]
  progress: Progress
  // Called once per round, with the lessons to review (empty when every answer was right).
  onFinished: (reviewList: ReviewItem[]) => void
  onOpenLesson: (lessonId: string) => void
  onClose: () => void
}

// Like a small exam: no hints, and the answers show only at the end. Nothing is saved in progress.
export function RefresherScreen({
  lessons,
  progress,
  onFinished,
  onOpenLesson,
  onClose,
}: RefresherScreenProps) {
  const { language, t } = useLanguage()
  const [questions, setQuestions] = useState(() => buildRefresher(lessons, progress, Math.random))
  const [answers, setAnswers] = useState<(string | null)[]>(() => questions.map(() => null))
  const [index, setIndex] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const messageRef = useRef<HTMLParagraphElement>(null)
  const shouldMoveFocus = useRef(false)

  // The tapped button disappears or changes, so focus moves to the new question or the score.
  useEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    messageRef.current?.focus()
  }, [questions, index, isFinished])

  function startAgain() {
    const nextQuestions = buildRefresher(lessons, progress, Math.random)
    shouldMoveFocus.current = true
    setQuestions(nextQuestions)
    setAnswers(nextQuestions.map(() => null))
    setIndex(0)
    setIsFinished(false)
  }

  if (questions.length === 0) {
    return (
      <section>
        <h2 className="text-xl font-bold">{t.refresherTitle}</h2>
        <p className="mt-4 text-text-muted">{t.refresherLocked}</p>
      </section>
    )
  }

  if (isFinished) {
    const reviewList = getReviewList(questions, answers)
    const missedQuestions = questions.filter(
      (question, i) => !isCorrectAnswer(question, answers[i]),
    )
    return (
      <section>
        <h2 className="text-xl font-bold">{t.refresherTitle}</h2>
        <div className="mt-6 space-y-6 rounded-2xl border border-review bg-surface p-5">
          <p ref={messageRef} tabIndex={-1} className="text-lg font-semibold">
            {t.checkScoreLabel}: {scoreCheck(questions, answers).right} {t.checkOf}{' '}
            {questions.length}
          </p>
          {reviewList.length === 0 ? (
            <p className="font-semibold text-success">{t.refresherAllRight}</p>
          ) : (
            <>
              <ReviewList items={reviewList} lessons={lessons} onOpenLesson={onOpenLesson} />
              <div>
                <h3 className="font-mono text-xs uppercase tracking-wider text-text-subtle">
                  {t.refresherMissedTitle}
                </h3>
                <ol className="mt-3 space-y-3">
                  {missedQuestions.map((question, i) => {
                    const rightOption = question.options.find((o) => o.id === question.answer)
                    return (
                      <li
                        key={i}
                        className="space-y-3 rounded-lg border border-border bg-surface-raised p-3"
                      >
                        {question.code !== undefined && <CodeLines code={question.code} />}
                        <p className="font-semibold">{pick(question.text, language)}</p>
                        {rightOption !== undefined && (
                          <p>
                            <span className="font-semibold">{t.checkRightAnswerLabel}: </span>
                            {pick(rightOption.text, language)}
                          </p>
                        )}
                        {question.why !== undefined && (
                          <p className="text-text-muted">
                            <span className="font-semibold">{t.whyLabel}: </span>
                            {pick(question.why, language)}
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ol>
              </div>
            </>
          )}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={startAgain} className={primaryButtonClass}>
            {t.refresherAgain}
          </button>
          <button type="button" onClick={onClose} className={secondaryButtonClass}>
            {t.backToMap}
          </button>
        </div>
      </section>
    )
  }

  const question = questions[index]
  const selectedId = answers[index]
  const isLastQuestion = index === questions.length - 1

  function selectOption(optionId: string) {
    setAnswers(answers.map((answer, i) => (i === index ? optionId : answer)))
  }

  // Reported in the click and not in an effect, so one round is never reported twice.
  function goNext() {
    shouldMoveFocus.current = true
    if (!isLastQuestion) {
      setIndex(index + 1)
      return
    }
    setIsFinished(true)
    onFinished(getReviewList(questions, answers))
  }

  function optionClass(optionId: string): string {
    const base = 'min-h-11 w-full rounded-lg border px-4 py-3 text-left '
    return optionId === selectedId
      ? base + 'border-accent bg-surface-raised'
      : base + 'border-border-strong bg-surface'
  }

  return (
    <section>
      <h2 className="text-xl font-bold">{t.refresherTitle}</h2>
      <div className="mt-6 space-y-4 rounded-2xl border border-review bg-surface p-5">
        {/* Focus lands here, above the code, so a phone does not scroll past the code. */}
        <p ref={messageRef} tabIndex={-1} className="font-mono text-sm text-text-subtle">
          {t.checkQuestionLabel} {index + 1} {t.checkOf} {questions.length}
        </p>
        {question.code !== undefined && <CodeLines code={question.code} />}
        {question.kind === 'word' && <p className="text-text-muted">{t.practiceQuestion}</p>}
        <p className="text-lg font-semibold">{pick(question.text, language)}</p>
        <div className="space-y-3">
          {question.options.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === selectedId}
              onClick={() => selectOption(option.id)}
              className={optionClass(option.id)}
            >
              {pick(option.text, language)}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={selectedId === null}
          onClick={goNext}
          className={secondaryButtonClass}
        >
          {isLastQuestion ? t.checkFinish : t.next}
        </button>
      </div>
    </section>
  )
}
