import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { adminDepartmentsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { SearchField } from '../../components/fields'
import { PageHeader } from '../../components/PageHeader'
import type { DepartmentDetails } from '../../types/api'

export function DepartmentsPage() {
  const { t } = useTranslation()
  const departments = useApi(adminDepartmentsApi.list)
  const notice = useLocation().state as { created?: string; updated?: string } | null

  return (
    <>
      <PageHeader
        title={t('adminDepartments.title')}
        subtitle={t('adminDepartments.subtitle')}
        action={
          <Link to="/admin/departments/new" className={buttonStyles()}>
            <Plus aria-hidden="true" />
            {t('adminDepartments.new')}
          </Link>
        }
      />
      {notice && (
        <div className="mb-6">
          <Alert tone="success">
            {notice.created
              ? t('adminDepartments.created', { name: notice.created })
              : t('adminDepartments.updated', { name: notice.updated })}
          </Alert>
        </div>
      )}
      <AsyncContent state={departments}>
        {(data) =>
          data.length === 0 ? (
            <EmptyState message={t('adminDepartments.empty')} />
          ) : (
            <DepartmentList departments={data} />
          )
        }
      </AsyncContent>
    </>
  )
}

function DepartmentList({ departments }: { departments: DepartmentDetails[] }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase()
  const matches = departments.filter(({ name, description }) =>
    `${name} ${description ?? ''}`.toLowerCase().includes(search),
  )

  return (
    <>
      <div className="mb-5 max-w-xl">
        <SearchField label={t('adminDepartments.searchLabel')} value={query} onChange={setQuery} />
      </div>
      {matches.length === 0 ? (
        <EmptyState message={t('adminDepartments.noMatches')} />
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {matches.map(({ id, name, description }) => (
            <li key={id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="font-semibold text-neutral-900 wrap-anywhere">{name}</p>
                <p className="line-clamp-2 max-w-3xl text-neutral-600 wrap-anywhere">
                  {description ?? t('adminDepartments.noDescription')}
                </p>
              </div>
              <Link
                to={`/admin/departments/${id}`}
                aria-label={t('adminDepartments.editNamed', { name })}
                className={buttonStyles('secondary')}
              >
                <Pencil aria-hidden="true" />
                {t('common.edit')}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}