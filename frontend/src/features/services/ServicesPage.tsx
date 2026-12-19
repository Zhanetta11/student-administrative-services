import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { EmptyState } from '../../components/EmptyState'
import { SearchField, SelectField } from '../../components/fields'
import { PageHeader } from '../../components/PageHeader'
import type { AdministrativeService } from '../../types/api'
import { ServiceCard } from './ServiceCard'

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
        <ul className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {matches.map((service) => (
            <li key={service.id}>
              <ServiceCard service={service} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
