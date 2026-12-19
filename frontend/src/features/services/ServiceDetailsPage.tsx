import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { PageHeader } from '../../components/PageHeader'
import { NextSteps } from './NextSteps'

export function ServiceDetailsPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const service = useApi(useCallback(() => servicesApi.details(id), [id]))

  return (
    <AsyncContent state={service}>
      {({ id: serviceId, name, description, department }) => (
        <>
          <PageHeader
            title={name}
            subtitle={description ?? t('services.noDescription')}
            back={{ to: '/services', label: t('services.back') }}
          />
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <NextSteps department={department.name} />
            <div className="rounded-lg border border-neutral-200 bg-white p-5 max-lg:order-first sm:p-6">
              <p className="text-sm text-neutral-600">{t('services.responsible')}</p>
              <p className="font-semibold text-neutral-900">{department.name}</p>
              <Link to={`/services/${serviceId}/apply`} className={`${buttonStyles()} mt-5 w-full`}>
                {t('services.apply')}
              </Link>
            </div>
          </div>
        </>
      )}
    </AsyncContent>
  )
}
