import { useTranslation } from 'react-i18next'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatList } from '../../components/StatList'

export function AdminOverviewPage() {
  const { t } = useTranslation()
  const services = useApi(servicesApi.list)

  return (
    <>
      <PageHeader title={t('admin.title')} subtitle={t('admin.subtitle')} />
      <AsyncContent state={services}>
        {(data) => (
          <>
            <StatList
              stats={[
                { label: t('admin.activeServices'), value: data.length },
                { label: t('admin.departments'), value: new Set(data.map(({ department }) => department.id)).size },
              ]}
            />
            <h2 className="mt-10 mb-4 text-2xl font-semibold">{t('admin.catalog')}</h2>
            {data.length === 0 ? (
              <EmptyState message={t('services.empty')} />
            ) : (
              <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
                <table className="w-full min-w-xl text-left">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-neutral-700">
                    <tr className="*:px-5 *:py-3 *:font-semibold">
                      <th scope="col">{t('admin.service')}</th>
                      <th scope="col">{t('services.responsible')}</th>
                      <th scope="col">{t('admin.description')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {data.map((service) => (
                      <tr key={service.id} className="align-top *:px-5 *:py-3.5">
                        <td className="font-semibold text-neutral-900">{service.name}</td>
                        <td>{service.department.name}</td>
                        <td>{service.description ?? t('services.noDescription')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </AsyncContent>
    </>
  )
}