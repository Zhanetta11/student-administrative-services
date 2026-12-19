import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { StatusBadge } from '../../components/StatusBadge'
import { formatDate } from '../../locales/format'
import type { RequestSummary } from '../../types/api'

interface RequestTableProps {
  requests: RequestSummary[]
  basePath: string
  staffView?: boolean
  renderAction?: (request: RequestSummary) => ReactNode
}

export function RequestTable({ requests, basePath, staffView = false, renderAction }: RequestTableProps) {
  const { t } = useTranslation()

  function action(request: RequestSummary) {
    return (
      <div className="flex items-center gap-4 md:justify-end">
        {renderAction?.(request)}
        <Link
          to={`${basePath}/${request.id}`}
          aria-label={t('common.viewRequest', { subject: request.subject })}
          className="py-2 font-semibold text-navy-700 hover:underline"
        >
          {t('common.view')}
        </Link>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
      <table className="hidden w-full text-left md:table">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
          <tr className="*:px-5 *:py-3 *:font-semibold">
            <th scope="col">{t('requests.subject')}</th>
            {staffView && <th scope="col">{t('requests.student')}</th>}
            <th scope="col">{t('requests.status')}</th>
            {staffView && <th scope="col">{t('requests.reviewer')}</th>}
            <th scope="col">{t('requests.submitted')}</th>
            <th scope="col">
              <span className="sr-only">{t('requests.actions')}</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {requests.map((request) => (
            <tr key={request.id} className="align-top *:px-5 *:py-3.5">
              <td>
                <p className="font-semibold text-neutral-900 wrap-anywhere">{request.subject}</p>
                <p className="text-neutral-600">{request.serviceName}</p>
              </td>
              {staffView && <td>{request.studentName}</td>}
              <td>
                <StatusBadge status={request.status} />
              </td>
              {staffView && <td>{request.reviewerName ?? t('requests.notAssigned')}</td>}
              <td className="whitespace-nowrap tabular-nums">{formatDate(request.createdAt)}</td>
              <td className="py-1.5!">{action(request)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-neutral-200 md:hidden">
        {requests.map((request) => (
          <li key={request.id} className="space-y-2 p-4">
            <StatusBadge status={request.status} />
            <div>
              <p className="font-semibold text-neutral-900 wrap-anywhere">{request.subject}</p>
              <p className="text-neutral-600">{request.serviceName}</p>
              {staffView && <p className="text-neutral-600">{request.studentName}</p>}
              <p className="text-neutral-600">{formatDate(request.createdAt)}</p>
            </div>
            {action(request)}
          </li>
        ))}
      </ul>
    </div>
  )
}