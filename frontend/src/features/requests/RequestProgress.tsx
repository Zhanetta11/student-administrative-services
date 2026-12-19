import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { STATUS_APPEARANCE } from '../../components/statusAppearance'
import type { RequestStatus } from '../../types/api'
import { getProgress } from './progress'

const MARKERS = {
  completed: 'border-brand-700 bg-brand-700 text-white',
  upcoming: 'border-neutral-300 bg-white',
}

export function RequestProgress({ status }: { status: RequestStatus }) {
  const { t } = useTranslation()
  const steps = getProgress(status)
  const { icon: StatusIcon, marker } = STATUS_APPEARANCE[status]

  if (steps.length === 0) return null

  return (
    <ol
      aria-label={t('progress.label')}
      className="mb-6 grid grid-cols-3 rounded-lg border border-neutral-200 bg-white px-4 py-5 sm:px-6"
    >
      {steps.map(({ step, state }) => (
        <li key={step} aria-current={state === 'current' ? 'step' : undefined} className="group min-w-0">
          <div className="flex items-center">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full border ${state === 'current' ? marker : MARKERS[state]}`}
            >
              {state === 'current' && <StatusIcon aria-hidden="true" className="size-4.5" />}
              {state === 'completed' && <Check aria-hidden="true" className="size-4.5" />}
            </span>
            <span
              className={`mx-2 h-0.5 flex-1 group-last:hidden ${state === 'completed' ? 'bg-brand-700' : 'bg-neutral-200'}`}
            />
          </div>
          <p className={`mt-2 pr-2 text-sm font-semibold sm:text-base ${state === 'upcoming' ? 'text-neutral-600' : 'text-neutral-900'}`}>
            {t(`progress.${step}`)}
          </p>
          <p className="pr-2 text-sm text-neutral-600">
            {state === 'current' ? t(`status.${status}`) : t(`progress.${state}`)}
          </p>
        </li>
      ))}
    </ol>
  )
}
