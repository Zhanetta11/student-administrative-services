import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { servicesApi, studentRequestsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import type { RequestContent } from '../../types/api'
import { NextSteps } from '../services/NextSteps'
import { RequestForm } from './RequestForm'

export function NewRequestPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const service = useApi(useCallback(() => servicesApi.details(id), [id]))

  async function submit(serviceId: number, content: RequestContent) {
    const request = await studentRequestsApi.submit(serviceId, content)
    await navigate(`/requests/${request.id}`, { state: { submitted: true } })
  }

  return (
    <AsyncContent state={service}>
      {({ id: serviceId, name, description, department }) => (
        <>
          <PageHeader
            title={name}
            documentTitle={t('requestForm.title')}
            subtitle={
              <>
                {description && <p>{description}</p>}
                <p>{t('requestForm.subtitle', { department: department.name })}</p>
              </>
            }
            back={{ to: `/services/${serviceId}`, label: t('requestForm.backToService') }}
          />
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <Panel title={t('requestForm.title')}>
              <RequestForm
                submitLabel={t('requestForm.submit')}
                submittingLabel={t('requestForm.submitting')}
                onSubmit={(content) => submit(serviceId, content)}
                secondaryAction={
                  <Link to={`/services/${serviceId}`} className={buttonStyles('secondary')}>
                    {t('common.cancel')}
                  </Link>
                }
              />
            </Panel>
            <NextSteps department={department.name} />
          </div>
        </>
      )}
    </AsyncContent>
  )
}
