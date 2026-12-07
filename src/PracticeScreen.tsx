import { useEffect, useRef, useState } from 'react'
import { useLanguage } from './language-context'
import { pick } from './lib/language'
import {
  buildPracticeQuestions,
  canPractice,
  isPracticeAnswerRight,
  type PracticeWord,
} from './lib/practice'

const secondaryButtonClass =
  'min-h-11 rounded-md border border-border-strong bg-surface px-4 font-semibold text-accent'

const primaryButtonClass = 'min-h-11 rounded-md bg-accent px-4 font-semibold text-bg'

// The card on the skill map that opens practice. Amber, like the "Review now" card in the design.
export function PracticeCard({ words, onStart }: { words: PracticeWord[]; onStart: () => void }) {
  const { t } = useLanguage()
  return (
    <section className="mt-6 rounded-xl border border-review bg-surface p-5">
      <h2 className="font-mono text-xs uppercase tracking-wider text-review">{t.practiceTitle}</h2>
      {canPractice(words) ? (
        <>
          <p className="mt-2 text-text-muted">
            {words.length} {t.practiceWordCount}
          </p>
          <button type="button" onClick={onStart} className={`${primaryButtonClass} mt-4`}>
            {t.practiceStart}
          </button>
        </>
      ) : (
        <p className="mt-2 text-text-muted">{t.practiceLocked}</p>
      )}
    </section>
  )
}

type PracticeScreenProps = {
  words: PracticeWord[]
  onClose: () => void
}

// One question at a time: read a meaning, tap the word. Nothing is saved; it is only practice.
export function PracticeScreen({ words, onClose }: PracticeScreenProps) {
  const { language, t } = useLanguage()
  const [questions, setQuestions] = useState(() => buildPracticeQuestions(words, Math.random))
  const [index, setIndex] = useState(0)
  const [pickedTerm, setPickedTerm] = useState<string | null>(null)
  const [rightCount, setRightCount] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const headingRef = useRef<HTMLParagraphElement>(null)

  // The Next button disappears after a tap, so move focus to the new question for keyboard and screen reader users.
  useEffect(() => {
    if (index > 0) headingRef.current?.focus()
  }, [index])

  // A fresh mix of words, back to question 1.
  function startAgain() {
    setQuestions(buildPracticeQuestions(words, Math.random))
    setIndex(0)
    setPickedTerm(null)
    setRightCount(0)
    setIsFinished(false)
  }

  if (questions.length === 0) {
    return (
      <section>
        <h2 className="text-xl font-bold">{t.practiceTitle}</h2>
        <p className="mt-4 text-text-muted">{t.practiceLocked}</p>
      </section>
    )
  }

  if (isFinished) {
    return (
      <section>
        <h2 className="text-xl font-bold">{t.practiceTitle}</h2>
        <div className="mt-6 rounded-xl border border-border bg-surface p-5" role="status">
          <p className="font-mono text-xs uppercase tracking-wider text-text-subtle">
            {t.checkScoreLabel}
          </p>
          <p className="mt-2 text-2xl font-bold">
            {rightCount} {t.checkOf} {questions.length}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={startAgain} className={primaryButtonClass}>
            {t.practiceAgain}
          </button>
          <button type="button" onClick={onClose} className={secondaryButtonClass}>
            {t.backToMap}
          </button>
        </div>
      </section>
    )
  }

  const question = questions[index]
  const isAnswered = pickedTerm !== null
  const isRight = isAnswered && isPracticeAnswerRight(question, pickedTerm)
  const isLastQuestion = index === questions.length - 1

  function pickTerm(term: string) {
    if (pickedTerm !== null) return
    setPickedTerm(term)
    if (isPracticeAnswerRight(question, term)) setRightCount((count) => count + 1)
  }

  function goNext() {
    if (isLastQuestion) {
      setIsFinished(true)
      return
    }
    setIndex(index + 1)
    setPickedTerm(null)
  }

  // After a tap: the right word turns mint and a wrong pick turns amber. The words below say the same.
  function optionClass(term: string): string {
    const base = 'min-h-11 w-full rounded-lg border px-4 py-3 text-left font-mono '
    if (isAnswered && term === question.word.term) return base + 'border-success bg-surface-raised'
    if (isAnswered && term === pickedTerm) return base + 'border-review bg-surface-raised'
    return base + 'border-border-strong bg-surface'
  }

  return (
    <section>
      <h2 className="text-xl font-bold">{t.practiceTitle}</h2>
      <p className="mt-1 font-mono text-xs uppercase tracking-wider text-text-subtle">
        {t.checkQuestionLabel} {index + 1} {t.checkOf} {questions.length}
      </p>

      <div className="mt-6 rounded-xl border border-border bg-surface p-5">
        <p ref={headingRef} tabIndex={-1} className="font-semibold text-text-muted">
          {t.practiceQuestion}
        </p>
        <p className="mt-2 text-lg font-semibold">{pick(question.word, language)}</p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {question.options.map((term) => (
            <button
              key={term}
              type="button"
              disabled={isAnswered}
              onClick={() => pickTerm(term)}
              className={optionClass(term)}
            >
              {term}
            </button>
          ))}
        </div>

        {isAnswered && (
          <div className="mt-4" role="status">
            <p className={isRight ? 'font-semibold text-success' : 'font-semibold text-review'}>
              {isRight ? t.answerCorrect : t.answerWrong}
            </p>
            {!isRight && (
              <p className="mt-1 text-text-muted">
                <span className="font-semibold">{t.checkRightAnswerLabel}: </span>
                <span className="font-mono">{question.word.term}</span>
              </p>
            )}
            <button type="button" onClick={goNext} className={`${secondaryButtonClass} mt-3`}>
              {isLastQuestion ? t.checkFinish : t.next} →
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
