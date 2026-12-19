import { Check, SquarePen, X } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '../../components/Button'
import { TextAreaField } from '../../components/fields'

const MIN_COMMENT = 10
const MAX_COMMENT = 2000

const DECISIONS = [
  { value: 'approve', icon: Check, confirmLabel: 'review.confirmApprove', hint: 'review.approveHint' },
  { value: 'requestRevision', icon: SquarePen, confirmLabel: 'review.confirmRequestRevision', hint: 'review.requestRevisionHint' },
  { value: 'reject', icon: X, confirmLabel: 'review.confirmReject', hint: 'review.rejectHint' },
] as const

export type Decision = (typeof DECISIONS)[number]['value']

interface DecisionFormProps {
  submitting: boolean
  onDecide: (decision: Decision, comment: string) => void
}

export function DecisionForm({ submitting, onDecide }: DecisionFormProps) {
  const { t } = useTranslation()
  const [decision, setDecision] = useState<Decision>('approve')
  const [comment, setComment] = useState('')
  const [validated, setValidated] = useState(false)
  const selected = DECISIONS.find(({ value }) => value === decision)!
  const commentRequired = decision !== 'approve'

  const length = comment.trim().length
  let commentError: string | undefined
  if (commentRequired && length === 0) commentError = t('validation.required')
  else if (commentRequired && length < MIN_COMMENT) commentError = t('validation.minLength', { min: MIN_COMMENT })
  else if (length > MAX_COMMENT) commentError = t('validation.maxLength', { max: MAX_COMMENT })

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidated(true)
    if (!commentError) onDecide(decision, comment.trim())
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-6">
      <fieldset>
        <legend className="mb-2 font-semibold text-neutral-900">{t('review.decision')}</legend>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {DECISIONS.map(({ value, icon: Icon }) => (
            <label
              key={value}
              className="flex min-h-11 flex-auto cursor-pointer items-center gap-2.5 rounded-md border border-neutral-300 px-3 font-semibold transition-colors hover:border-neutral-400 has-checked:border-brand-700 has-checked:bg-brand-50 has-checked:text-brand-800 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-700"
            >
              <input
                type="radio"
                name="decision"
                value={value}
                checked={decision === value}
                onChange={() => {
                  setDecision(value)
                  setValidated(false)
                }}
                className="size-4 shrink-0 accent-brand-700"
              />
              <span className="flex-1 whitespace-nowrap">{t(`review.${value}`)}</span>
              <Icon aria-hidden="true" className="size-4.5 shrink-0" />
            </label>
          ))}
        </div>
        <p className="mt-2 text-neutral-600">{t(selected.hint)}</p>
      </fieldset>
      <TextAreaField
        label={commentRequired ? t('review.comment') : `${t('review.comment')} (${t('common.optional')})`}
        rows={4}
        limit={MAX_COMMENT}
        required={commentRequired}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        error={validated ? commentError : undefined}
      />
      <Button type="submit" variant={decision === 'reject' ? 'danger' : 'primary'} disabled={submitting}>
        {submitting ? t('review.saving') : t(selected.confirmLabel)}
      </Button>
    </form>
  )
}
