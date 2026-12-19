import { ChevronRight, Plus, SquarePen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { servicesApi, studentRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { SectionHeader } from '../../components/SectionHeader'
import { StatList } from '../../components/StatList'
import type { RequestSummary } from '../../types/api'
import { useCurrentUser } from '../auth/AuthContext'
import { COMPLETED, countByStatus, IN_PROGRESS } from './filters'
import { NoRequests } from './MyRequestsPage'
import { RequestTable } from './RequestTable'

const RECENT_LIMIT = 5

export function StudentDashboardPage() {
  const { t } = useTranslation()
  const user = useCurrentUser()
  const requests = useApi(studentRequestsApi.list)
  const services = useApi(servicesApi.list)

  return (
    <>
      <PageHeader
        title={t('dashboard.welcome', { name: user.firstName })}
        documentTitle={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        action={
          <Link to="/services" className={buttonStyles()}>
            <Plus aria-hidden="true" />
            {t('dashboard.newRequest')}
          </Link>
        }
      />
      <AsyncContent state={requests}>{(data) => <RequestsSummary requests={data} />}</AsyncContent>

      <section aria-labelledby="available-services" className="mt-10">
        <SectionHeader
          id="available-services"
          title={t('dashboard.popular')}
          link={{ to: '/services', label: t('dashboard.allServices') }}
        />
        <AsyncContent state={services}>
          {(data) =>
            data.length === 0 ? (
              <EmptyState message={t('services.empty')} />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {data.map((service) => (
                  <li key={service.id}>
                    <Link
                      to={`/services/${service.id}`}
                      className="flex h-full items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white px-5 py-4 transition-colors hover:border-brand-700"
                    >
                      <span>
                        <span className="block font-semibold text-brand-700">{service.name}</span>
                        <span className="block text-sm text-neutral-600">{service.department.name}</span>
                      </span>
                      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-neutral-500" />
                    </Link>
                  </li>
                ))}
              </ul>
            )
          }
        </AsyncContent>
      </section>
    </>
  )
}

function RequestsSummary({ requests }: { requests: RequestSummary[] }) {
  const { t } = useTranslation()
  const awaitingRevision = requests.filter((request) => request.status === 'NEEDS_REVISION')

  return (
    <>
      {awaitingRevision.length > 0 && <RevisionTasks requests={awaitingRevision} />}
      <StatList
        stats={[
          { label: t('dashboard.total'), value: requests.length },
          { label: t('dashboard.inProgress'), value: countByStatus(requests, IN_PROGRESS) },
          {
            label: t('dashboard.needsRevision'),
            value: awaitingRevision.length,
            needsAttention: awaitingRevision.length > 0,
          },
          { label: t('dashboard.completed'), value: countByStatus(requests, COMPLETED) },
        ]}
      />
      <section aria-labelledby="recent-requests" className="mt-10">
        <SectionHeader
          id="recent-requests"
          title={t('dashboard.recent')}
          link={{ to: '/requests', label: t('dashboard.allRequests') }}
        />
        {requests.length === 0 ? (
          <NoRequests />
        ) : (
          <RequestTable requests={requests.slice(0, RECENT_LIMIT)} basePath="/requests" />
        )}
      </section>
    </>
  )
}

function RevisionTasks({ requests }: { requests: RequestSummary[] }) {
  const { t } = useTranslation()

  return (
    <section
      aria-labelledby="revision-tasks"
      className="mb-6 rounded-lg border border-attention-200 bg-attention-50 px-5 py-4 text-attention-900"
    >
      <h2 id="revision-tasks" className="flex items-start gap-3 font-sans text-base font-semibold tracking-normal text-attention-900">
        <SquarePen aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-attention-600" />
        {t('dashboard.revisionNotice', { count: requests.length })}
      </h2>
      <ul className="mt-3 divide-y divide-attention-200 sm:pl-8">
        {requests.map((request) => (
          <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="font-semibold wrap-anywhere">{request.subject}</p>
              <p className="text-sm">{request.serviceName}</p>
            </div>
            <Link
              to={`/requests/${request.id}`}
              aria-label={t('dashboard.revisionActionFor', { subject: request.subject })}
              className={buttonStyles('secondary')}
            >
              {t('dashboard.revisionAction')}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
