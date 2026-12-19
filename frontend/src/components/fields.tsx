import { ChevronDown, CircleAlert, Search } from 'lucide-react'
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'

const CONTROL =
  'w-full rounded-md border border-neutral-400 bg-white px-3 py-2 text-neutral-900 transition-colors hover:border-neutral-600 focus-visible:border-brand-700 focus-visible:outline-offset-0 aria-invalid:border-red-700 disabled:bg-neutral-100'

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
      <label htmlFor={id} className="mb-1.5 block font-semibold text-neutral-900">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mb-2 text-neutral-600">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 font-medium text-red-700">
          <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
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
      <div className="relative">
        <input
          id={id}
          className={`${CONTROL} ${trailing ? 'pr-12' : ''}`}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, error, hint)}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-1">{trailing}</div>}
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
  const id = useId()

  return (
    <FieldFrame id={id} label={label}>
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-4.5 text-neutral-500" />
        <input
          id={id}
          type="search"
          className={`${CONTROL} pl-10`}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </FieldFrame>
  )
}

interface SelectFieldProps extends FieldProps, SelectHTMLAttributes<HTMLSelectElement> {}

export function SelectField({ label, error, hint, ...props }: SelectFieldProps) {
  const id = useId()

  return (
    <FieldFrame id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <select id={id} className={`${CONTROL} appearance-none pr-10`} {...props} />
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 size-4.5 text-neutral-500"
        />
      </div>
    </FieldFrame>
  )
}
