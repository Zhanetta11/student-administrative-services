import { RotateCw } from 'lucide-react'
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
import { daysAwaitingStaff, requestsInView, VIEWS, type View } from './workload'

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

  function waitingTime(request: RequestSummary) {
    const days = daysAwaitingStaff(request)
    if (days === null) return null
    return days === 0 ? t('staff.waitingToday') : t('staff.waitingDays', { count: days })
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
            <RotateCw aria-hidden="true" />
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
              <div
                role="group"
                aria-label={t('staff.views')}
                className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5"
              >
                {VIEWS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === view}
                    onClick={() => updateParams(value, '')}
                    className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-white px-4 py-3 text-left text-neutral-700 transition-colors hover:border-neutral-400 aria-pressed:border-brand-700 aria-pressed:bg-brand-50 aria-pressed:text-brand-800"
                  >
                    <span className="font-semibold">{t(`staff.${value}`)}</span>
                    <span className="mt-1 font-serif text-2xl font-semibold tabular-nums">
                      {requestsInView(data, value, user.id).length}
                    </span>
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
                      renderWaitingTime={waitingTime}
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
