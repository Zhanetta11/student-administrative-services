import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Panel } from '../../components/Panel'
import { formatDateTime } from '../../locales/format'
import type { RequestDetails } from '../../types/api'
import { RequestTimeline } from './RequestTimeline'

interface RequestOverviewProps {
  request: RequestDetails
  showStudent?: boolean
  children?: ReactNode
}

export function RequestOverview({ request, showStudent = false, children }: RequestOverviewProps) {
  const { t } = useTranslation()

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-6">
        {children}
        <Panel title={t('requestDetails.description')}>
          <p className="max-w-prose whitespace-pre-line wrap-anywhere">{request.description}</p>
        </Panel>
        <Panel title={t('requestDetails.history')}>
          <RequestTimeline history={request.history} />
        </Panel>
      </div>
      <Panel title={t('requestDetails.information')}>
        <dl className="space-y-4">
          <InformationItem label={t('requests.service')}>{request.service.name}</InformationItem>
          <InformationItem label={t('requestDetails.department')}>{request.service.department.name}</InformationItem>
          {showStudent && (
            <InformationItem label={t('requests.student')}>
              {request.studentName}
              <br />
              <a href={`mailto:${request.studentEmail}`} className="text-brand-700 underline hover:text-brand-800">
                {request.studentEmail}
              </a>
            </InformationItem>
          )}
          <InformationItem label={t('requests.reviewer')}>
            {request.reviewerName ?? t('requests.notAssigned')}
          </InformationItem>
          <InformationItem label={t('requests.submitted')}>{formatDateTime(request.createdAt)}</InformationItem>
          <InformationItem label={t('requests.updated')}>{formatDateTime(request.updatedAt)}</InformationItem>
        </dl>
      </Panel>
    </div>
  )
}

function InformationItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-neutral-600">{label}</dt>
      <dd className="font-semibold text-neutral-900 wrap-anywhere">{children}</dd>
    </div>
  )
}
