import { useState, type ReactNode, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../../api/client'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/Button'
import { TextAreaField, TextField } from '../../components/fields'
import type { RequestContent } from '../../types/api'

const SUBJECT_LIMIT = 255
const DESCRIPTION_LIMIT = 5000

interface RequestFormProps {
  initialContent?: RequestContent
  submitLabel: string
  submittingLabel: string
  onSubmit: (content: RequestContent) => Promise<void>
  secondaryAction?: ReactNode
}

export function RequestForm({
  initialContent = { subject: '', description: '' },
  submitLabel,
  submittingLabel,
  onSubmit,
  secondaryAction,
}: RequestFormProps) {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const [content, setContent] = useState(initialContent)
  const [validated, setValidated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<unknown>(null)

  function fieldError(field: keyof RequestContent, limit: number) {
    if (!content[field].trim()) return t('validation.required')
    if (content[field].length > limit) return t('validation.maxLength', { max: limit })
    if (failure instanceof ApiError && failure.invalidFields.includes(field)) return t('validation.invalid')
    return undefined
  }

  const subjectError = fieldError('subject', SUBJECT_LIMIT)
  const descriptionError = fieldError('description', DESCRIPTION_LIMIT)

  function update(field: keyof RequestContent, value: string) {
    setContent((current) => ({ ...current, [field]: value }))
    setFailure(null)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidated(true)
    if (subjectError || descriptionError) return

    setFailure(null)
    setSubmitting(true)
    try {
      await onSubmit({ subject: content.subject.trim(), description: content.description.trim() })
    } catch (error) {
      setFailure(error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      {failure !== null && <Alert tone="error">{errorMessage(failure)}</Alert>}
      <TextField
        label={t('requestForm.subject')}
        hint={t('requestForm.subjectHint')}
        value={content.subject}
        maxLength={SUBJECT_LIMIT}
        onChange={(event) => update('subject', event.target.value)}
        error={validated ? subjectError : undefined}
      />
      <TextAreaField
        label={t('requestForm.description')}
        hint={t('requestForm.descriptionHint')}
        rows={8}
        limit={DESCRIPTION_LIMIT}
        value={content.description}
        onChange={(event) => update('description', event.target.value)}
        error={validated ? descriptionError : undefined}
      />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? submittingLabel : submitLabel}
        </Button>
        {secondaryAction}
      </div>
    </form>
  )
}