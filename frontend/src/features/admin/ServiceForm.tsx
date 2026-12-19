import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ApiError } from '../../api/client'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { Button, buttonStyles } from '../../components/Button'
import { SelectField, TextAreaField, TextField } from '../../components/fields'
import type { AdministrativeService, ServiceContent } from '../../types/api'

const NAME_LIMIT = 200
const DESCRIPTION_LIMIT = 2000

interface ServiceFormProps {
  departments: AdministrativeService['department'][]
  service?: AdministrativeService
  submitLabel: string
  onSubmit: (content: ServiceContent) => Promise<void>
}

export function ServiceForm({ departments, service, submitLabel, onSubmit }: ServiceFormProps) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const [content, setContent] = useState({
    name: service?.name ?? '',
    description: service?.description ?? '',
    departmentId: service ? String(service.department.id) : '',
  })
  const [validated, setValidated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)

  const nameTaken = failure instanceof ApiError && failure.status === 409
  const rejectedFields = failure instanceof ApiError ? failure.invalidFields : []

  function fieldError(field: keyof typeof content) {
    if (field !== 'description' && !content[field].trim()) return t('validation.required')
    return rejectedFields.includes(field) ? t('validation.invalid') : undefined
  }

  const nameError = nameTaken ? t('adminServices.nameTaken') : fieldError('name')
  const departmentError = fieldError('departmentId')

  function update(field: keyof typeof content, value: string) {
    setContent((current) => ({ ...current, [field]: value }))
    setFailure(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidated(true)
    if (!content.name.trim() || !content.departmentId) return

    setFailure(null)
    setSubmitting(true)
    try {
      await onSubmit({
        name: content.name.trim(),
        description: content.description.trim(),
        departmentId: Number(content.departmentId),
      })
    } catch (error) {
      setFailure(error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      {failure !== null && !nameTaken && <Alert tone="error">{errorMessage(failure)}</Alert>}
      <TextField
        label={t('adminServices.name')}
        value={content.name}
        maxLength={NAME_LIMIT}
        onChange={(event) => update('name', event.target.value)}
        error={validated ? nameError : undefined}
      />
      <SelectField
        label={t('adminServices.department')}
        hint={t(service ? 'adminServices.departmentFixed' : 'adminServices.departmentHint')}
        value={content.departmentId}
        disabled={Boolean(service)}
        onChange={(event) => update('departmentId', event.target.value)}
        error={validated ? departmentError : undefined}
      >
        <option value="">{t('adminServices.chooseDepartment')}</option>
        {departments.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </SelectField>
      <TextAreaField
        label={`${t('adminServices.description')} (${t('common.optional')})`}
        hint={t('adminServices.descriptionHint')}
        rows={4}
        limit={DESCRIPTION_LIMIT}
        maxLength={DESCRIPTION_LIMIT}
        value={content.description}
        onChange={(event) => update('description', event.target.value)}
        error={fieldError('description')}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? t('common.saving') : submitLabel}
        </Button>
        <Link to="/admin/services" className={buttonStyles('secondary')}>
          {t('common.cancel')}
        </Link>
      </div>
    </form>
  )
}