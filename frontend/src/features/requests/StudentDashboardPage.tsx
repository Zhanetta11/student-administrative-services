import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { servicesApi, studentRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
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
            {t('dashboard.newRequest')}
          </Link>
        }
      />
      <AsyncContent state={requests}>{(data) => <RequestsSummary requests={data} />}</AsyncContent>

      <section aria-labelledby="available-services" className="mt-12">
        <SectionHeading id="available-services" title={t('dashboard.popular')} to="/services" linkLabel={t('dashboard.allServices')} />
        <AsyncContent state={services}>
          {(data) =>
            data.length === 0 ? (
              <EmptyState message={t('services.empty')} />
            ) : (
              <ul className="grid gap-x-8 sm:grid-cols-2">
                {data.map((service) => (
                  <li key={service.id} className="border-t border-neutral-300">
                    <Link to={`/services/${service.id}`} className="group block py-3.5">
                      <span className="font-semibold text-navy-800 group-hover:underline">{service.name}</span>
                      <span className="block text-neutral-600">{service.department.name}</span>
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
  const revisionPath = awaitingRevision.length === 1 ? `/requests/${awaitingRevision[0].id}` : '/requests'

  return (
    <>
      {awaitingRevision.length > 0 && (
        <div className="mb-6">
          <Alert tone="warning">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p>{t('dashboard.revisionNotice', { count: awaitingRevision.length })}</p>
              <Link to={revisionPath} className="font-semibold underline">
                {t('dashboard.revisionAction')}
              </Link>
            </div>
          </Alert>
        </div>
      )}
      <StatList
        stats={[
          { label: t('dashboard.total'), value: requests.length },
          { label: t('dashboard.inProgress'), value: countByStatus(requests, IN_PROGRESS) },
          { label: t('dashboard.needsRevision'), value: awaitingRevision.length },
          { label: t('dashboard.completed'), value: countByStatus(requests, COMPLETED) },
        ]}
      />
      <section aria-labelledby="recent-requests" className="mt-10">
        <SectionHeading id="recent-requests" title={t('dashboard.recent')} to="/requests" linkLabel={t('dashboard.allRequests')} />
        {requests.length === 0 ? (
          <NoRequests />
        ) : (
          <RequestTable requests={requests.slice(0, RECENT_LIMIT)} basePath="/requests" />
        )}
      </section>
    </>
  )
}

function SectionHeading({ id, title, to, linkLabel }: { id: string; title: string; to: string; linkLabel: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      <Link to={to} className="font-semibold text-navy-700 hover:underline">
        {linkLabel}
      </Link>
    </div>
  )
}