import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from 'react-router'
import { adminDepartmentsApi, adminServicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import type { ServiceContent } from '../../types/api'
import { ServiceForm } from './ServiceForm'

const LIST_PATH = '/admin/services'

export function NewServicePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const departments = useApi(adminDepartmentsApi.list)

  async function create(content: ServiceContent) {
    const { name } = await adminServicesApi.create(content)
    await navigate(LIST_PATH, { state: { created: name } })
  }

  return (
    <>
      <PageHeader title={t('adminServices.new')} back={{ to: LIST_PATH, label: t('adminServices.back') }} />
      <AsyncContent state={departments}>
        {(data) =>
          data.length === 0 ? (
            <EmptyState
              message={t('adminServices.noDepartments')}
              action={
                <Link to="/admin/departments/new" className={buttonStyles('secondary')}>
                  {t('adminDepartments.new')}
                </Link>
              }
            />
          ) : (
            <div className="max-w-3xl">
              <Panel title={t('adminServices.information')}>
                <ServiceForm departments={data} submitLabel={t('adminServices.create')} onSubmit={create} />
              </Panel>
            </div>
          )
        }
      </AsyncContent>
    </>
  )
}

export function EditServicePage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const service = useApi(useCallback(() => adminServicesApi.details(id), [id]))

  async function save(content: ServiceContent) {
    const { name } = await adminServicesApi.update(id, content)
    await navigate(LIST_PATH, { state: { updated: name } })
  }

  return (
    <AsyncContent state={service}>
      {(data) => (
        <>
          <PageHeader
            title={data.name}
            documentTitle={t('adminServices.edit')}
            subtitle={t('adminServices.editHint')}
            back={{ to: LIST_PATH, label: t('adminServices.back') }}
          />
          <div className="max-w-3xl">
            <Panel title={t('adminServices.information')}>
              <ServiceForm
                departments={[data.department]}
                service={data}
                submitLabel={t('common.save')}
                onSubmit={save}
              />
            </Panel>
          </div>
        </>
      )}
    </AsyncContent>
  )
}