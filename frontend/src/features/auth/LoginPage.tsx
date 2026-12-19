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

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <title>{`${t('login.title')} | ${t('app.name')}`}</title>
      <div className="flex flex-col justify-between gap-12 bg-navy-900 px-6 py-8 text-white sm:px-12 lg:py-12">
        <div className="flex items-center gap-3">
          <BrandMark className="size-9 shrink-0" />
          <span className="font-serif text-xl font-semibold">{t('app.name')}</span>
        </div>
        <div className="hidden max-w-md lg:block">
          <p className="font-serif text-4xl leading-tight font-semibold text-balance">{t('login.headline')}</p>
          <ol className="mt-10 space-y-6 border-l border-navy-600 pl-6 text-lg text-navy-100">
            <li>{t('login.steps.choose')}</li>
            <li>{t('login.steps.review')}</li>
            <li>{t('login.steps.follow')}</li>
          </ol>
        </div>
        <div className="hidden lg:block" />
      </div>

      <main className="flex justify-center bg-white px-6 py-12 sm:px-12 lg:items-center">
        <form noValidate onSubmit={handleSubmit} className="w-full max-w-sm space-y-6">
          <div>
            <h1 className="text-3xl font-semibold">{t('login.title')}</h1>
            <p className="mt-2 text-lg text-neutral-600">{t('login.subtitle')}</p>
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
              <Button variant="secondary" className="shrink-0" onClick={() => setPasswordVisible(!passwordVisible)}>
                {passwordVisible ? t('login.hidePassword') : t('login.showPassword')}
              </Button>
            }
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? t('login.submitting') : t('login.submit')}
          </Button>
        </form>
      </main>
    </div>
  )
}