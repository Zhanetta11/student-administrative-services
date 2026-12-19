import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { staffRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { Button } from '../../components/Button'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { StatusBadge } from '../../components/StatusBadge'
import type { RequestDetails } from '../../types/api'
import { useCurrentUser } from '../auth/AuthContext'
import { RequestOverview } from '../requests/RequestOverview'
import { RequestProgress } from '../requests/RequestProgress'
import { DecisionForm, type Decision } from './DecisionForm'
import { getReviewState } from './reviewActions'

type Action = 'claim' | 'resume' | Decision

const SUCCESS_MESSAGES = {
  claim: 'review.claimed',
  resume: 'review.resumed',
  approve: 'review.approved',
  requestRevision: 'review.revisionRequested',
  reject: 'review.rejected',
} as const

function perform(action: Action, id: number, comment: string) {
  switch (action) {
    case 'claim':
      return staffRequestsApi.claim(id)
    case 'resume':
      return staffRequestsApi.resume(id)
    case 'approve':
      return staffRequestsApi.approve(id, comment || null)
    case 'requestRevision':
      return staffRequestsApi.requestRevision(id, comment)
    case 'reject':
      return staffRequestsApi.reject(id, comment)
  }
}

export function StaffRequestPage() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { id = '' } = useParams()
  const request = useApi(useCallback(() => staffRequestsApi.details(id), [id]))
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState<{ tone: 'success' | 'warning' | 'error'; message: string } | null>(null)

  async function handleAction(action: Action, comment = '') {
    if (!request.data) return
    setSubmitting(true)
    setNotice(null)
    try {
      request.setData(await perform(action, request.data.id, comment))
      setNotice({ tone: 'success', message: t(SUCCESS_MESSAGES[action]) })
    } catch (error) {
      const outdated = error instanceof ApiError && (error.status === 409 || error.status === 403)
      setNotice({ tone: outdated ? 'warning' : 'error', message: errorMessage(error) })
      if (outdated) await request.reload()
    } finally {
      setSubmitting(false)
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
            back={{ to: '/staff', label: t('staff.back') }}
          />
          <RequestProgress status={data.status} />
          <RequestOverview request={data} showStudent>
            {notice && <Alert tone={notice.tone}>{notice.message}</Alert>}
            <ReviewPanel request={data} submitting={submitting} onAction={(action, comment) => void handleAction(action, comment)} />
          </RequestOverview>
        </>
      )}
    </AsyncContent>
  )
}

interface ReviewPanelProps {
  request: RequestDetails
  submitting: boolean
  onAction: (action: Action, comment?: string) => void
}

function ReviewPanel({ request, submitting, onAction }: ReviewPanelProps) {
  const { t } = useTranslation()
  const user = useCurrentUser()

  function content() {
    switch (getReviewState(request, user.id)) {
      case 'claimable':
        return (
          <>
            <p className="mb-4">{t('review.claimHint')}</p>
            <Button disabled={submitting} onClick={() => onAction('claim')}>
              {submitting ? t('review.claiming') : t('review.claim')}
            </Button>
          </>
        )
      case 'resumable':
        return (
          <>
            <p className="mb-4">{t('review.resumeHint')}</p>
            <Button disabled={submitting} onClick={() => onAction('resume')}>
              {submitting ? t('review.resuming') : t('review.resume')}
            </Button>
          </>
        )
      case 'deciding':
        return <DecisionForm submitting={submitting} onDecide={onAction} />
      case 'waitingForStudent':
        return <p>{t('review.waitingForStudent')}</p>
      case 'assignedToOther':
        return <p>{t('review.assignedToOther', { reviewer: request.reviewerName ?? '' })}</p>
      case 'finalized':
        return <p>{t('review.finalized')}</p>
    }
  }

  return <Panel title={t('review.title')}>{content()}</Panel>
}
