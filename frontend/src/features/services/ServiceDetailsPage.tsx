import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { servicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'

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
          <div className="max-w-3xl space-y-6">
            <p>
              <span className="block text-neutral-600">{t('services.responsible')}</span>
              <span className="text-lg font-semibold text-neutral-900">{department.name}</span>
            </p>
            <Panel title={t('services.nextTitle')}>
              <ol className="list-decimal space-y-2 pl-5 marker:font-semibold marker:text-navy-700">
                <li>{t('services.next.submit')}</li>
                <li>{t('services.next.review', { department: department.name })}</li>
                <li>{t('services.next.decision')}</li>
              </ol>
            </Panel>
            <Link to={`/services/${serviceId}/apply`} className={buttonStyles()}>
              {t('services.apply')}
            </Link>
          </div>
        </>
      )}
    </AsyncContent>
  )
}