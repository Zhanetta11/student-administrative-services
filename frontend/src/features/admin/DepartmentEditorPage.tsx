import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { adminDepartmentsApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { AsyncContent } from '../../components/AsyncContent'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import type { DepartmentContent } from '../../types/api'
import { DepartmentForm } from './DepartmentForm'

const LIST_PATH = '/admin/departments'

export function NewDepartmentPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  async function create(content: DepartmentContent) {
    const { name } = await adminDepartmentsApi.create(content)
    await navigate(LIST_PATH, { state: { created: name } })
  }

  return (
    <>
      <PageHeader title={t('adminDepartments.new')} back={{ to: LIST_PATH, label: t('adminDepartments.back') }} />
      <div className="max-w-3xl">
        <Panel title={t('adminDepartments.information')}>
          <DepartmentForm submitLabel={t('adminDepartments.create')} onSubmit={create} />
        </Panel>
      </div>
    </>
  )
}

export function EditDepartmentPage() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const department = useApi(useCallback(() => adminDepartmentsApi.details(id), [id]))

  async function save(content: DepartmentContent) {
    const { name } = await adminDepartmentsApi.update(id, content)
    await navigate(LIST_PATH, { state: { updated: name } })
  }

  return (
    <AsyncContent state={department}>
      {({ name, description }) => (
        <>
          <PageHeader
            title={name}
            documentTitle={t('adminDepartments.edit')}
            subtitle={t('adminDepartments.editHint')}
            back={{ to: LIST_PATH, label: t('adminDepartments.back') }}
          />
          <div className="max-w-3xl">
            <Panel title={t('adminDepartments.information')}>
              <DepartmentForm
                initialContent={{ name, description: description ?? '' }}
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