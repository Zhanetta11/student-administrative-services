import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { studentRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import type { RequestSummary } from '../../types/api'
import { filterRequests } from './filters'
import { RequestFilters } from './RequestFilters'
import { RequestTable } from './RequestTable'

export function MyRequestsPage() {
  const { t } = useTranslation()
  const requests = useApi(studentRequestsApi.list)

  return (
    <>
      <PageHeader
        title={t('requests.title')}
        subtitle={t('requests.subtitle')}
        action={
          <Link to="/services" className={buttonStyles()}>
            {t('dashboard.newRequest')}
          </Link>
        }
      />
      <AsyncContent state={requests}>
        {(data) => (data.length === 0 ? <NoRequests /> : <FilteredRequests requests={data} />)}
      </AsyncContent>
    </>
  )
}

export function NoRequests() {
  const { t } = useTranslation()

  return (
    <EmptyState
      message={t('requests.empty')}
      action={
        <Link to="/services" className={buttonStyles('secondary')}>
          {t('requests.emptyAction')}
        </Link>
      }
    />
  )
}

function FilteredRequests({ requests }: { requests: RequestSummary[] }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const matches = filterRequests(requests, query, status)

  return (
    <>
      <RequestFilters
        searchLabel={t('requests.searchLabel')}
        query={query}
        status={status}
        onQueryChange={setQuery}
        onStatusChange={setStatus}
      />
      {matches.length === 0 ? (
        <EmptyState message={t('requests.noMatches')} />
      ) : (
        <RequestTable requests={matches} basePath="/requests" />
      )}
    </>
  )
}