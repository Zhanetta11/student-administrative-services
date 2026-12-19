import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { studentRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { StatusBadge } from '../../components/StatusBadge'
import type { RequestContent, RequestDetails } from '../../types/api'
import { RequestForm } from './RequestForm'
import { RequestOverview } from './RequestOverview'
import { RequestProgress } from './RequestProgress'

type Notice = 'submitted' | 'resubmitted' | 'conflict'

export function RequestDetailsPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const request = useApi(useCallback(() => studentRequestsApi.details(id), [id]))
  const justSubmitted = Boolean((location.state as { submitted?: boolean } | null)?.submitted)
  const [notice, setNotice] = useState<Notice | null>(justSubmitted ? 'submitted' : null)

  useEffect(() => {
    if (justSubmitted) void navigate('.', { replace: true, state: null })
  }, [justSubmitted, navigate])

  async function resubmit(requestId: number, content: RequestContent) {
    setNotice(null)
    try {
      request.setData(await studentRequestsApi.resubmit(requestId, content))
      setNotice('resubmitted')
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 409)) throw error
      setNotice('conflict')
      await request.reload()
    }
  }

  return (
    <AsyncContent state={request}>
      {(data) => (
        <>
          <PageHeader
            title={data.subject}
            subtitle={
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={data.status} />
                {t('requests.number', { id: data.id })}
              </div>
            }
            back={{ to: '/requests', label: t('requests.back') }}
          />
          <RequestProgress status={data.status} />
          <RequestOverview request={data}>
            <StudentNotice notice={notice} request={data} />
            {data.status === 'NEEDS_REVISION' && (
              <ResubmitPanel request={data} onSubmit={(content) => resubmit(data.id, content)} />
            )}
          </RequestOverview>
        </>
      )}
    </AsyncContent>
  )
}

function StudentNotice({ notice, request }: { notice: Notice | null; request: RequestDetails }) {
  const { t } = useTranslation()
  const department = request.service.department.name

  if (notice === 'conflict') return <Alert tone="warning">{t('errors.conflict')}</Alert>
  if (notice === 'submitted') return <Alert tone="success">{t('requestDetails.submittedNotice', { department })}</Alert>
  if (notice === 'resubmitted') return <Alert tone="success">{t('requestDetails.resubmittedNotice')}</Alert>

  const tones = { APPROVED: 'success', REJECTED: 'error', NEEDS_REVISION: 'warning' } as const
  const tone = request.status in tones ? tones[request.status as keyof typeof tones] : 'info'
  return (
    <Alert tone={tone}>
      {t(`requestDetails.guidance.${request.status}`, { department, reviewer: request.reviewerName ?? '' })}
    </Alert>
  )
}

interface ResubmitPanelProps {
  request: RequestDetails
  onSubmit: (content: RequestContent) => Promise<void>
}

function ResubmitPanel({ request, onSubmit }: ResubmitPanelProps) {
  const { t } = useTranslation()
  const comment = request.history.findLast((entry) => entry.newStatus === 'NEEDS_REVISION')?.comment

  return (
    <Panel title={t('requestDetails.resubmitTitle')}>
      {comment && (
        <div className="mb-6">
          <p className="mb-1 font-semibold text-neutral-900">{t('requestDetails.reviewerComment')}</p>
          <blockquote className="rounded-md border border-attention-200 bg-attention-50 px-4 py-3 text-attention-900 whitespace-pre-line wrap-anywhere">{comment}</blockquote>
        </div>
      )}
      <RequestForm
        initialContent={{ subject: request.subject, description: request.description }}
        submitLabel={t('requestDetails.resubmit')}
        submittingLabel={t('requestDetails.resubmitting')}
        onSubmit={onSubmit}
      />
    </Panel>
  )
}
