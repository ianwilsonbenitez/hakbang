import { useLanguage } from './language-context'

// A lesson's code with line numbers, shown above a question so it can be answered from the screen.
export function CodeLines({ code }: { code: string }) {
  const { t } = useLanguage()
  return (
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
  )
}
