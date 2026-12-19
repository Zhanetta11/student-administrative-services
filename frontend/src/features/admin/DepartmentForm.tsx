import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ApiError } from '../../api/client'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { Button, buttonStyles } from '../../components/Button'
import { TextAreaField, TextField } from '../../components/fields'
import type { DepartmentContent } from '../../types/api'

const NAME_LIMIT = 150
const DESCRIPTION_LIMIT = 2000

interface DepartmentFormProps {
  initialContent?: DepartmentContent
  submitLabel: string
  onSubmit: (content: DepartmentContent) => Promise<void>
}

export function DepartmentForm({
  initialContent = { name: '', description: '' },
  submitLabel,
  onSubmit,
}: DepartmentFormProps) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const [content, setContent] = useState(initialContent)
  const [validated, setValidated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)

  const nameTaken = failure instanceof ApiError && failure.status === 409
  const rejectedFields = failure instanceof ApiError ? failure.invalidFields : []
  const requiredError = content.name.trim() ? undefined : t('validation.required')
  const nameError = nameTaken
    ? t('adminDepartments.nameTaken')
    : (requiredError ?? (rejectedFields.includes('name') ? t('validation.invalid') : undefined))

  function update(field: keyof DepartmentContent, value: string) {
    setContent((current) => ({ ...current, [field]: value }))
    setFailure(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidated(true)
    if (requiredError) return

    setFailure(null)
    setSubmitting(true)
    try {
      await onSubmit({ name: content.name.trim(), description: content.description.trim() })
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
        label={t('adminDepartments.name')}
        value={content.name}
        maxLength={NAME_LIMIT}
        onChange={(event) => update('name', event.target.value)}
        error={validated ? nameError : undefined}
      />
      <TextAreaField
        label={`${t('adminDepartments.description')} (${t('common.optional')})`}
        hint={t('adminDepartments.descriptionHint')}
        rows={4}
        limit={DESCRIPTION_LIMIT}
        maxLength={DESCRIPTION_LIMIT}
        value={content.description}
        onChange={(event) => update('description', event.target.value)}
        error={rejectedFields.includes('description') ? t('validation.invalid') : undefined}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? t('common.saving') : submitLabel}
        </Button>
        <Link to="/admin/departments" className={buttonStyles('secondary')}>
          {t('common.cancel')}
        </Link>
      </div>
    </form>
  )
}