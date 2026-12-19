import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '../../api/client'
import { staffRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import type { CurrentUser, RequestSummary } from '../../types/api'
import { useCurrentUser } from '../auth/AuthContext'
import { filterRequests } from '../requests/filters'
import { RequestFilters } from '../requests/RequestFilters'
import { RequestTable } from '../requests/RequestTable'
import { getReviewState } from './reviewActions'

const VIEWS = ['unassigned', 'mine', 'all'] as const
type View = (typeof VIEWS)[number]

function requestsInView(requests: RequestSummary[], view: View, userId: number) {
  if (view === 'all') return requests
  return requests.filter((request) =>
    view === 'mine' ? request.reviewerId === userId : getReviewState(request, userId) === 'claimable',
  )
}

export function StaffDashboardPage() {
  const { t } = useTranslation()
  const user = useCurrentUser()

  return (
    <>
      {user.departmentName ? (
        <DepartmentRequests user={user} departmentName={user.departmentName} />
      ) : (
        <>
          <PageHeader title={t('staff.title')} />
          <Alert tone="warning">{t('staff.noDepartment')}</Alert>
        </>
      )}
    </>
  )
}

function DepartmentRequests({ user, departmentName }: { user: CurrentUser; departmentName: string }) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const navigate = useNavigate()
  const requests = useApi(staffRequestsApi.list)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [claimingId, setClaimingId] = useState<number | null>(null)
  const [failure, setFailure] = useState<string | null>(null)
  const view = VIEWS.find((value) => value === searchParams.get('view')) ?? 'unassigned'
  const status = searchParams.get('status') ?? ''

  function updateParams(nextView: View, nextStatus: string) {
    setSearchParams({ view: nextView, ...(nextStatus && { status: nextStatus }) }, { replace: true })
  }

  async function claim(id: number) {
    setClaimingId(id)
    setFailure(null)
    try {
      await staffRequestsApi.claim(id)
      await navigate(`/staff/requests/${id}`)
    } catch (error) {
      const conflict = error instanceof ApiError && error.status === 409
      setFailure(conflict ? t('staff.claimConflict') : errorMessage(error))
      if (conflict) await requests.reload()
    } finally {
      setClaimingId(null)
    }
  }

  return (
    <>
      <PageHeader
        title={t('staff.title')}
        subtitle={t('staff.subtitle', { department: departmentName })}
        action={
          <Button variant="secondary" disabled={requests.loading} onClick={() => void requests.reload()}>
            {t('common.refresh')}
          </Button>
        }
      />
      {failure && (
        <div className="mb-6">
          <Alert tone="warning">{failure}</Alert>
        </div>
      )}
      <AsyncContent state={requests}>
        {(data) => {
          const inView = requestsInView(data, view, user.id)
          const matches = filterRequests(inView, query, status)
          return (
            <>
              <div role="group" aria-label={t('staff.views')} className="mb-6 flex flex-wrap gap-2">
                {VIEWS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === view}
                    onClick={() => updateParams(value, '')}
                    className="min-h-10 rounded-md border border-neutral-300 bg-white px-4 font-semibold text-neutral-700 transition-colors hover:border-navy-300 aria-pressed:border-navy-800 aria-pressed:bg-navy-800 aria-pressed:text-white"
                  >
                    {t(`staff.${value}`)}
                    <span className="ml-2 tabular-nums opacity-80">{requestsInView(data, value, user.id).length}</span>
                  </button>
                ))}
              </div>
              {inView.length === 0 ? (
                <EmptyState message={t(`staff.empty.${view}`)} />
              ) : (
                <>
                  <RequestFilters
                    searchLabel={t('staff.searchLabel')}
                    query={query}
                    status={status}
                    onQueryChange={setQuery}
                    onStatusChange={(value) => updateParams(view, value)}
                  />
                  {matches.length === 0 ? (
                    <EmptyState message={t('requests.noMatches')} />
                  ) : (
                    <RequestTable
                      requests={matches}
                      basePath="/staff/requests"
                      staffView
                      renderAction={(request) =>
                        getReviewState(request, user.id) === 'claimable' && (
                          <Button
                            variant="secondary"
                            aria-label={t('staff.claimRequest', { subject: request.subject })}
                            disabled={claimingId !== null}
                            onClick={() => void claim(request.id)}
                          >
                            {claimingId === request.id ? t('staff.claiming') : t('staff.claim')}
                          </Button>
                        )
                      }
                    />
                  )}
                </>
              )}
            </>
          )
        }}
      </AsyncContent>
    </>
  )
}
