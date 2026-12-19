import { useTranslation } from 'react-i18next'
import type { RequestStatus } from '../types/api'

const STYLES: Record<RequestStatus, string> = {
  DRAFT: 'bg-neutral-100 text-neutral-700',
  SUBMITTED: 'bg-navy-100 text-navy-800',
  UNDER_REVIEW: 'bg-amber-100 text-amber-900',
  NEEDS_REVISION: 'bg-orange-100 text-orange-900',
  RESUBMITTED: 'bg-violet-100 text-violet-900',
  APPROVED: 'bg-emerald-100 text-emerald-900',
  REJECTED: 'bg-red-100 text-red-900',
  CANCELLED: 'bg-neutral-100 text-neutral-700',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useTranslation()

  return (
    <span className={`inline-block rounded px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${STYLES[status]}`}>
      {t(`status.${status}`)}
    </span>
  )
}