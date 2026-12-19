import { useTranslation } from 'react-i18next'
import { formatDateTime } from '../../locales/format'
import type { RequestHistoryEntry, RequestStatus } from '../../types/api'

const MARKERS: Partial<Record<RequestStatus, string>> = {
  NEEDS_REVISION: 'border-orange-600 bg-orange-600',
  APPROVED: 'border-emerald-700 bg-emerald-700',
  REJECTED: 'border-red-700 bg-red-700',
}

export function RequestTimeline({ history }: { history: RequestHistoryEntry[] }) {
  const { t } = useTranslation()

  return (
    <ol>
      {history.map((entry, index) => {
        const resumed = entry.oldStatus === 'RESUBMITTED' && entry.newStatus === 'UNDER_REVIEW'
        return (
          <li key={index} className="relative pb-7 pl-8 last:pb-0 not-last:before:absolute not-last:before:top-3 not-last:before:bottom-[-0.5rem] not-last:before:left-[0.4375rem] not-last:before:w-0.5 not-last:before:bg-neutral-200">
            <span
              aria-hidden="true"
              className={`absolute top-1.5 left-0 size-4 rounded-full border-2 ${MARKERS[entry.newStatus] ?? 'border-navy-700 bg-white'}`}
            />
            <p className="font-semibold text-neutral-900">
              {resumed ? t('history.reviewResumed') : t(`history.${entry.newStatus}`)}
            </p>
            <p className="text-neutral-600">
              {t('requestDetails.by', { name: entry.changedBy, date: formatDateTime(entry.createdAt) })}
            </p>
            {entry.comment && (
              <blockquote className="mt-2 rounded-md bg-neutral-100 px-4 py-3 whitespace-pre-line wrap-anywhere">
                {entry.comment}
              </blockquote>
            )}
          </li>
        )
      })}
    </ol>
  )
}