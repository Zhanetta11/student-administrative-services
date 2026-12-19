import { Eye, EyeOff, FileCheck, FilePen, FileSearch } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import { ApiError } from '../../api/client'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { BrandMark } from '../../components/BrandMark'
import { Button } from '../../components/Button'
import { TextField } from '../../components/fields'
import { useAuth } from './AuthContext'
import { HOME_PATHS } from './ProtectedRoute'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/

const STEPS = [
  { name: 'submit', icon: FilePen },
  { name: 'review', icon: FileSearch },
  { name: 'decision', icon: FileCheck },
] as const

export function LoginPage() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { user, signOutReason, signIn } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [validated, setValidated] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? HOME_PATHS[user.role]} replace />
  }

  const emailError = !email.trim()
    ? t('validation.required')
    : !EMAIL_PATTERN.test(email.trim())
      ? t('validation.email')
      : undefined
  const passwordError = password.trim() ? undefined : t('validation.required')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidated(true)
    setFailure(null)
    if (emailError || passwordError) return

    setSubmitting(true)
    try {
      await signIn(email.trim(), password)
    } catch (error) {
      const invalidCredentials = error instanceof ApiError && (error.status === 401 || error.status === 400)
      setFailure(invalidCredentials ? t('login.invalidCredentials') : errorMessage(error))
      setSubmitting(false)
    }
  }

  const passwordToggleLabel = passwordVisible ? t('login.hidePassword') : t('login.showPassword')
  const PasswordIcon = passwordVisible ? EyeOff : Eye

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-white lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-1">
      <title>{`${t('login.title')} | ${t('app.name')}`}</title>
      <div className="flex flex-col bg-navy-900 px-6 py-5 text-white sm:px-10 lg:px-14 lg:py-12">
        <div className="flex items-center gap-3">
          <BrandMark className="size-9 shrink-0" />
          <span className="font-serif text-lg leading-tight font-semibold sm:text-xl">{t('app.name')}</span>
        </div>
        <div className="my-auto hidden max-w-md py-10 lg:block">
          <p className="font-serif text-4xl leading-tight font-semibold tracking-tight text-balance">
            {t('login.headline')}
          </p>
          <ol className="mt-12">
            {STEPS.map(({ name, icon: Icon }) => (
              <li
                key={name}
                className="relative flex gap-5 pb-9 last:pb-0 not-last:before:absolute not-last:before:top-11 not-last:before:bottom-0 not-last:before:left-5.5 not-last:before:w-px not-last:before:bg-navy-600"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-navy-600 bg-navy-800">
                  <Icon aria-hidden="true" className="size-5 text-navy-100" />
                </span>
                <div>
                  <p className="text-lg font-semibold">{t(`login.steps.${name}.title`)}</p>
                  <p className="text-navy-200">{t(`login.steps.${name}.description`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <main className="flex justify-center px-6 py-10 sm:items-center sm:px-10">
        <form noValidate onSubmit={handleSubmit} className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-3xl font-semibold">{t('login.title')}</h1>
            <p className="mt-1.5 text-neutral-600">{t('login.subtitle')}</p>
          </div>
          {failure && <Alert tone="error">{failure}</Alert>}
          {!failure && signOutReason === 'expired' && <Alert tone="info">{t('login.sessionExpired')}</Alert>}
          <TextField
            label={t('login.email')}
            type="email"
            name="email"
            autoComplete="username"
            maxLength={255}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={validated ? emailError : undefined}
          />
          <TextField
            label={t('login.password')}
            type={passwordVisible ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={validated ? passwordError : undefined}
            trailing={
              <button
                type="button"
                aria-label={passwordToggleLabel}
                title={passwordToggleLabel}
                onClick={() => setPasswordVisible(!passwordVisible)}
                className="flex size-9 items-center justify-center rounded text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-navy-800"
              >
                <PasswordIcon aria-hidden="true" className="size-5" />
              </button>
            }
          />
          <Button type="submit" className="min-h-11 w-full" disabled={submitting}>
            {submitting ? t('login.submitting') : t('login.submit')}
          </Button>
        </form>
      </main>
    </div>
  )
}
