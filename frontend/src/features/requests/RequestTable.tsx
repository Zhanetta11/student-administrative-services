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
  renderWaitingTime?: (request: RequestSummary) => ReactNode
}

export function RequestTable({
  requests,
  basePath,
  staffView = false,
  renderAction,
  renderWaitingTime,
}: RequestTableProps) {
  const { t } = useTranslation()

  function subject(request: RequestSummary) {
    return (
      <>
        <Link
          to={`${basePath}/${request.id}`}
          className="font-semibold text-brand-700 wrap-anywhere hover:text-brand-800 hover:underline"
        >
          {request.subject}
        </Link>
        <p className="text-neutral-600">{request.serviceName}</p>
      </>
    )
  }

  function student(request: RequestSummary) {
    return `${t('requests.student')}: ${request.studentName}`
  }

  function reviewer(request: RequestSummary) {
    return `${t('requests.reviewer')}: ${request.reviewerName ?? t('requests.notAssigned')}`
  }

  return (
    <div className="@container overflow-hidden rounded-lg border border-neutral-200 bg-white">
      <table className="hidden w-full text-left @2xl:table">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-sm text-neutral-600">
          <tr className="*:px-5 *:py-2.5 *:font-semibold">
            <th scope="col">{t('requests.subject')}</th>
            {staffView && (
              <th scope="col" className="hidden min-w-40 @4xl:table-cell">
                {t('requests.student')}
              </th>
            )}
            <th scope="col">{t('requests.status')}</th>
            {staffView && (
              <th scope="col" className="hidden min-w-40 @5xl:table-cell">
                {t('requests.reviewer')}
              </th>
            )}
            <th scope="col">{t('requests.submitted')}</th>
            {renderAction && (
              <th scope="col" className="w-0">
                <span className="sr-only">{t('requests.actions')}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-200">
          {requests.map((request) => (
            <tr key={request.id} className="align-top transition-colors *:px-5 *:py-3.5 hover:bg-neutral-50">
              <td>
                {subject(request)}
                {staffView && <p className="mt-1 text-sm text-neutral-600 @4xl:hidden">{student(request)}</p>}
              </td>
              {staffView && <td className="hidden @4xl:table-cell">{request.studentName}</td>}
              <td>
                <StatusBadge status={request.status} />
                {staffView && <p className="mt-1 text-sm text-neutral-600 @5xl:hidden">{reviewer(request)}</p>}
              </td>
              {staffView && (
                <td className="hidden @5xl:table-cell">{request.reviewerName ?? t('requests.notAssigned')}</td>
              )}
              <td className="whitespace-nowrap tabular-nums">
                {formatDate(request.createdAt)}
                <p className="mt-1 text-sm text-neutral-600">{renderWaitingTime?.(request)}</p>
              </td>
              {renderAction && <td className="text-right">{renderAction(request)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-neutral-200 @2xl:hidden">
        {requests.map((request) => {
          const action = renderAction?.(request)
          return (
            <li key={request.id} className="p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <StatusBadge status={request.status} />
                <span className="text-sm text-neutral-600 tabular-nums">{formatDate(request.createdAt)}</span>
              </div>
              {subject(request)}
              {staffView && (
                <div className="mt-1 text-sm text-neutral-600">
                  <p>{student(request)}</p>
                  <p>{reviewer(request)}</p>
                  <p>{renderWaitingTime?.(request)}</p>
                </div>
              )}
              {action && <div className="mt-3">{action}</div>}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
