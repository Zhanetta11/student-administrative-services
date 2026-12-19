import { useTranslation } from 'react-i18next'
import { STATUS_APPEARANCE } from '../../components/statusAppearance'
import { formatDateTime } from '../../locales/format'
import type { RequestHistoryEntry } from '../../types/api'

export function RequestTimeline({ history }: { history: RequestHistoryEntry[] }) {
  const { t } = useTranslation()

  return (
    <ol>
      {history.map((entry, index) => {
        const { icon: Icon, marker } = STATUS_APPEARANCE[entry.newStatus]
        const resumed = entry.oldStatus === 'RESUBMITTED' && entry.newStatus === 'UNDER_REVIEW'
        return (
          <li
            key={index}
            className="relative flex gap-4 pb-6 last:pb-0 not-last:before:absolute not-last:before:top-9 not-last:before:bottom-0 not-last:before:left-4 not-last:before:w-px not-last:before:bg-neutral-300"
          >
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border ${marker}`}>
              <Icon aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="font-semibold text-neutral-900">
                {resumed ? t('history.reviewResumed') : t(`history.${entry.newStatus}`)}
              </p>
              <p className="text-sm text-neutral-600">
                {t('requestDetails.by', { name: entry.changedBy, date: formatDateTime(entry.createdAt) })}
              </p>
              {entry.comment && (
                <blockquote className="mt-2.5 rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3 whitespace-pre-line text-neutral-900 wrap-anywhere">
                  {entry.comment}
                </blockquote>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
