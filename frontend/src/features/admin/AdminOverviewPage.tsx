import { useTranslation } from 'react-i18next'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { SectionHeader } from '../../components/SectionHeader'
import { StatList } from '../../components/StatList'
import type { AdministrativeService } from '../../types/api'

function groupByDepartment(services: AdministrativeService[]) {
  const departments = new Map<number, { name: string; services: AdministrativeService[] }>()
  for (const service of services) {
    const { id, name } = service.department
    const department = departments.get(id) ?? { name, services: [] }
    department.services.push(service)
    departments.set(id, department)
  }
  return [...departments].sort(([, first], [, second]) => first.name.localeCompare(second.name))
}

export function AdminOverviewPage() {
  const { t } = useTranslation()
  const services = useApi(servicesApi.list)

  return (
    <>
      <PageHeader title={t('admin.title')} subtitle={t('admin.subtitle')} />
      <AsyncContent state={services}>
        {(data) => {
          const departments = groupByDepartment(data)
          return (
            <>
              <StatList
                stats={[
                  { label: t('admin.activeServices'), value: data.length },
                  { label: t('admin.departments'), value: departments.length },
                ]}
              />
              <section aria-labelledby="service-catalog" className="mt-10">
                <SectionHeader
                  id="service-catalog"
                  title={t('admin.catalog')}
                  link={{ to: '/admin/services', label: t('admin.manageServices') }}
                />
                {data.length === 0 ? (
                  <EmptyState message={t('services.empty')} />
                ) : (
                  <div className="grid items-start gap-6 xl:grid-cols-2">
                    {departments.map(([id, department]) => (
                      <Panel key={id} title={department.name}>
                        <p className="mb-4 text-sm text-neutral-600">
                          {t('admin.serviceCount', { count: department.services.length })}
                        </p>
                        <ul className="divide-y divide-neutral-200">
                          {department.services.map((service) => (
                            <li key={service.id} className="py-3 first:pt-0 last:pb-0">
                              <p className="font-semibold text-neutral-900">{service.name}</p>
                              <p className="text-neutral-600">{service.description ?? t('services.noDescription')}</p>
                            </li>
                          ))}
                        </ul>
                      </Panel>
                    ))}
                  </div>
                )}
              </section>
            </>
          )
        }}
      </AsyncContent>
    </>
  )
}
