import { useTranslation } from 'react-i18next'
import type { RequestStatus } from '../types/api'
import { STATUS_APPEARANCE } from './statusAppearance'

export function StatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useTranslation()
  const { icon: Icon, badge } = STATUS_APPEARANCE[status]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${badge}`}
    >
      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
      {t(`status.${status}`)}
    </span>
  )
}
