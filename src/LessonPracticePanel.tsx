import { useEffect, useRef, useState } from 'react'
import { useLanguage } from './language-context'
import { pick } from './lib/language'
import type { LessonChoice } from './lib/lesson'
import { isCorrectAnswer } from './lib/lesson-flow'
import { shuffle } from './lib/shuffle'

const buttonClass =
  'min-h-11 rounded-md border border-border-strong bg-surface px-4 font-semibold text-accent'

// The warm-up before Check: one tap answers, then the reason shows. Nothing is scored or saved.
export function LessonPracticePanel({ questions }: { questions: LessonChoice[] }) {
  const { language, t } = useLanguage()
  // File order on the first round; options are shuffled on each new round.
  const [shownQuestions, setShownQuestions] = useState(questions)
  const [index, setIndex] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isFinished, setIsFinished] = useState(false)
  const messageRef = useRef<HTMLParagraphElement>(null)
  const shouldMoveFocus = useRef(false)

  // The tapped button disappears, so focus moves to the new question (or the end message) for keyboard and screen reader users.
  useEffect(() => {
    if (!shouldMoveFocus.current) return
    shouldMoveFocus.current = false
    messageRef.current?.focus()
  }, [shownQuestions, index, isFinished])

  const question = shownQuestions[index]
  const isAnswered = selectedId !== null
  const isRight = isCorrectAnswer(question, selectedId)
  const rightOption = question.options.find((option) => option.id === question.answer)
  const isLastQuestion = index === shownQuestions.length - 1

  function goNext() {
    shouldMoveFocus.current = true
    if (isLastQuestion) {
      setIsFinished(true)
      return
    }
    setIndex(index + 1)
    setSelectedId(null)
  }

  function startAgain() {
    shouldMoveFocus.current = true
    setShownQuestions(
      questions.map((item) => ({ ...item, options: shuffle(item.options, Math.random) })),
    )
    setIndex(0)
    setSelectedId(null)
    setIsFinished(false)
  }

  function optionClass(optionId: string): string {
    const base = 'min-h-11 w-full rounded-lg border px-4 py-3 text-left '
    if (isAnswered && optionId === question.answer) return base + 'border-success bg-surface-raised'
    if (optionId === selectedId) return base + 'border-review bg-surface-raised'
    return base + 'border-border-strong bg-surface'
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="font-mono text-xs uppercase tracking-wider text-text-subtle">
        {t.lessonPracticeTitle}
      </h3>

      {isFinished ? (
        <div className="mt-3 space-y-4">
          <p ref={messageRef} tabIndex={-1} className="text-lg font-semibold">
            {t.lessonPracticeDone}
          </p>
          <button type="button" onClick={startAgain} className={buttonClass}>
            {t.practiceAgain}
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-4">
          <p className="font-mono text-sm text-text-subtle">
            {t.checkQuestionLabel} {index + 1} {t.checkOf} {shownQuestions.length}
          </p>
          <p ref={messageRef} tabIndex={-1} className="text-lg font-semibold">
            {pick(question.question, language)}
          </p>
          <div className="space-y-3">
            {question.options.map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={isAnswered}
                onClick={() => setSelectedId(option.id)}
                className={optionClass(option.id)}
              >
                {pick(option.text, language)}
              </button>
            ))}
          </div>

          {/* Always on the page, so a screen reader notices when the result appears inside it. */}
          <div role="status">
            {isAnswered && (
              <>
                <p className={isRight ? 'font-semibold text-success' : 'font-semibold text-review'}>
                  {isRight ? t.answerCorrect : t.answerWrong}
                </p>
                {!isRight && rightOption !== undefined && (
                  <p className="mt-1">
                    <span className="font-semibold">{t.checkRightAnswerLabel}: </span>
                    {pick(rightOption.text, language)}
                  </p>
                )}
                <p className="mt-1 text-text-muted">
                  <span className="font-semibold">{t.whyLabel}: </span>
                  {pick(question.why, language)}
                </p>
              </>
            )}
          </div>

          {isAnswered && (
            <button type="button" onClick={goNext} className={buttonClass}>
              {isLastQuestion ? t.lessonPracticeFinish : t.lessonPracticeNext}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
