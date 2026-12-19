import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'

const CONTROL =
  'w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900 aria-invalid:border-red-700 disabled:bg-neutral-100'

interface FieldProps {
  label: string
  error?: string
  hint?: string
}

interface FieldFrameProps extends FieldProps {
  id: string
  children: ReactNode
  footer?: ReactNode
}

function FieldFrame({ id, label, error, hint, children, footer }: FieldFrameProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold text-neutral-900">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-2 text-neutral-600">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 font-medium text-red-700">
          {error}
        </p>
      )}
      {footer}
    </div>
  )
}

function describedBy(id: string, error?: string, hint?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
}

interface TextFieldProps extends FieldProps, InputHTMLAttributes<HTMLInputElement> {
  trailing?: ReactNode
}

export function TextField({ label, error, hint, trailing, ...props }: TextFieldProps) {
  const id = useId()

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <div className="flex gap-2">
        <input
          id={id}
          className={CONTROL}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          {...props}
        />
        {trailing}
      </div>
    </FieldFrame>
  )
}

interface TextAreaFieldProps extends FieldProps, TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string
  limit: number
}

export function TextAreaField({ label, error, hint, limit, value, ...props }: TextAreaFieldProps) {
  const { t } = useTranslation()
  const id = useId()

  return (
    <FieldFrame
      id={id}
      label={label}
      error={error}
      hint={hint}
      footer={
        <p className="mt-1 text-sm text-neutral-600 tabular-nums">
          {t('common.characters', { count: value.length, max: limit })}
        </p>
      }
    >
      <textarea
        id={id}
        className={CONTROL}
        value={value}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, error, hint)}
        {...props}
      />
    </FieldFrame>
  )
}

export function SearchField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextField type="search" label={label} value={value} onChange={(event) => onChange(event.target.value)} />
}

interface SelectFieldProps extends FieldProps, SelectHTMLAttributes<HTMLSelectElement> {}

export function SelectField({ label, error, hint, ...props }: SelectFieldProps) {
  const id = useId()

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <select id={id} className={`${CONTROL} min-h-10.5`} {...props} />
    </FieldFrame>
  )
}