import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { SearchField, SelectField } from '../../components/fields'
import { PageHeader } from '../../components/PageHeader'
import type { AdministrativeService } from '../../types/api'

export function ServicesPage() {
  const { t } = useTranslation()
  const services = useApi(servicesApi.list)

  return (
    <>
      <PageHeader title={t('services.title')} subtitle={t('services.subtitle')} />
      <AsyncContent state={services}>
        {(data) => (data.length === 0 ? <EmptyState message={t('services.empty')} /> : <Catalog services={data} />)}
      </AsyncContent>
    </>
  )
}

function Catalog({ services }: { services: AdministrativeService[] }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const departments = [...new Set(services.map((service) => service.department.name))].sort()
  const matches = services.filter(
    (service) =>
      (!department || service.department.name === department) &&
      `${service.name} ${service.description ?? ''}`.toLowerCase().includes(query.trim().toLowerCase()),
  )

  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_18rem]">
        <SearchField label={t('services.searchLabel')} value={query} onChange={setQuery} />
        <SelectField
          label={t('services.department')}
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
        >
          <option value="">{t('services.allDepartments')}</option>
          {departments.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </SelectField>
      </div>
      {matches.length === 0 ? (
        <EmptyState message={t('services.noMatches')} />
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {matches.map((service) => (
            <li key={service.id} className="flex flex-col rounded-lg border border-neutral-200 bg-white p-6">
              <h2 className="text-xl font-semibold">{service.name}</h2>
              <p className="mt-1 text-neutral-600">{service.department.name}</p>
              <p className="mt-4 mb-6">{service.description ?? t('services.noDescription')}</p>
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2">
                <Link
                  to={`/services/${service.id}/apply`}
                  aria-label={t('services.applyFor', { name: service.name })}
                  className={buttonStyles()}
                >
                  {t('services.apply')}
                </Link>
                <Link
                  to={`/services/${service.id}`}
                  aria-label={t('services.detailsOf', { name: service.name })}
                  className="py-2 font-semibold text-navy-700 hover:underline"
                >
                  {t('services.details')}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
