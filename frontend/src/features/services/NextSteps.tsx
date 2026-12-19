import { useTranslation } from 'react-i18next'
import { Panel } from '../../components/Panel'

export function NextSteps({ department }: { department: string }) {
  const { t } = useTranslation()
  const steps = [
    t('services.next.submit'),
    t('services.next.review', { department }),
    t('services.next.decision'),
  ]

  return (
    <Panel title={t('services.nextTitle')}>
      <ol className="space-y-5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-800"
            >
              {index + 1}
            </span>
            <span className="pt-0.5">{step}</span>
          </li>
        ))}
      </ol>
    </Panel>
  )
}