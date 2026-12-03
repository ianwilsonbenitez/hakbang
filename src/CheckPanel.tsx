import { useState } from 'react'
import { useLanguage } from './language-context'
import { scoreCheck } from './lib/check'
import { pick } from './lib/language'
import { isCheckPassed } from './lib/mastery'
import type { Lesson } from './lib/lesson'
import { shuffle } from './lib/shuffle'

type CheckPanelProps = {
  questions: Lesson['check']
  // The lesson's code, shown above each question so it can be answered from the screen.
  code?: string
  bestScore: number | undefined
  // How many times the check was finished before, so the header can show it quietly.
  attempts: number | undefined
  // Called once when the learner finishes the last question, with the number of right answers.
  onFinished: (rightCount: number) => void
}

const buttonClass =
  'min-h-11 rounded-md border border-border-strong bg-surface px-4 font-semibold text-accent disabled:opacity-50'

export function CheckPanel({ questions, code, bestScore, attempts, onFinished }: CheckPanelProps) {
  const { language, t } = useLanguage()
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<(string | null)[]>(() => questions.map(() => null))
  const [isFinished, setIsFinished] = useState(false)
  // File order on the first try; options are shuffled on each retry.
  const [shownQuestions, setShownQuestions] = useState(questions)

  const question = shownQuestions[index]
  const selectedId = answers[index]
  const isLastQuestion = index === questions.length - 1

  function selectOption(optionId: string) {
    setAnswers(answers.map((answer, i) => (i === index ? optionId : answer)))
  }

  // Reported in the click and not in an effect, so switching steps never reports twice.
  function goNext() {
    if (!isLastQuestion) {
      setIndex(index + 1)
      return
    }
    setIsFinished(true)
    onFinished(scoreCheck(questions, answers).right)
  }

  // Shuffled here in the click, not while drawing the screen, so it does not change on every redraw.
  // Answers are saved by option id, so scoring does not care about the new order.
  function retry() {
    setShownQuestions(
      questions.map((item) => ({ ...item, options: shuffle(item.options, Math.random) })),
    )
    setIndex(0)
    setAnswers(questions.map(() => null))
    setIsFinished(false)
  }

  function optionClass(optionId: string): string {
    const base = 'min-h-11 w-full rounded-lg border px-4 py-3 text-left '
    return optionId === selectedId
      ? base + 'border-accent bg-surface-raised'
      : base + 'border-border-strong bg-surface'
  }

  return (
    <div className="rounded-2xl border border-review bg-surface p-5">
      <h3 className="font-mono text-xs uppercase tracking-wider text-text-subtle">
        {t.checkTitle}
        {bestScore !== undefined && ` · ${t.checkBestLabel}: ${bestScore} ${t.checkOf} ${questions.length}`}
        {attempts !== undefined && ` · ${t.checkAttemptsLabel}: ${attempts}`}
      </h3>

      {!isFinished && (
        <div className="mt-3 space-y-4">
          {code !== undefined && (
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-text-subtle">
                {t.checkCodeLabel}
              </p>
              <div className="mt-2 overflow-x-auto rounded-lg border border-border bg-bg py-2">
                {code.split('\n').map((text, index) => (
                  <div key={index} className="flex gap-x-3 px-3 font-mono text-[15px] leading-[1.9]">
                    <span aria-hidden="true" className="w-4 shrink-0 text-text-subtle">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-break-word">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p className="font-mono text-sm text-text-subtle">
            {t.checkQuestionLabel} {index + 1} {t.checkOf} {questions.length}
          </p>
          <p className="text-lg font-semibold">{pick(question.question, language)}</p>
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
            className={buttonClass}
          >
            {isLastQuestion ? t.checkFinish : t.next}
          </button>
        </div>
      )}

      {isFinished && (
        <div className="mt-3 space-y-4">
          <p
            role="status"
            className={
              'text-lg font-semibold ' +
              (isCheckPassed(scoreCheck(questions, answers).right) ? 'text-success' : 'text-review')
            }
          >
            {t.checkScoreLabel}: {scoreCheck(questions, answers).right} {t.checkOf} {questions.length}
          </p>
          <ol className="space-y-3">
            {questions.map((item, i) => {
              const isRight = answers[i] === item.answer
              const rightOption = item.options.find((option) => option.id === item.answer)
              return (
                <li key={i} className="rounded-lg border border-border bg-surface-raised p-3">
                  <p className="font-semibold">{pick(item.question, language)}</p>
                  <p className={isRight ? 'mt-1 font-semibold text-success' : 'mt-1 font-semibold text-review'}>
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
                    {pick(item.why, language)}
                  </p>
                </li>
              )
            })}
          </ol>
          <button type="button" onClick={retry} className={buttonClass}>
            {t.tryAgain}
          </button>
        </div>
      )}
    </div>
  )
}
