import { useTranslation } from 'react-i18next'
import { Link, Navigate, Route, Routes } from 'react-router'
import { useErrorMessage } from '../api/useErrorMessage'
import { Alert } from '../components/Alert'
import { Loading } from '../components/AsyncContent'
import { Button, buttonStyles } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { useAuth, useCurrentUser } from '../features/auth/AuthContext'
import { LoginPage } from '../features/auth/LoginPage'
import { HOME_PATHS, ProtectedRoute } from '../features/auth/ProtectedRoute'
import { AppLayout } from '../layouts/AppLayout'

export function App() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { loading, error, restoreSession } = useAuth()

  if (loading || error) {
    return (
      <main className="mx-auto max-w-xl px-6 py-16">
        <title>{t('app.name')}</title>
        {loading ? (
          <Loading />
        ) : (
          <Alert tone="error">
            <p className="mb-3">{errorMessage(error)}</p>
            <Button variant="secondary" onClick={() => void restoreSession()}>
              {t('common.retry')}
            </Button>
          </Alert>
        )}
      </main>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

function HomeRedirect() {
  return <Navigate to={HOME_PATHS[useCurrentUser().role]} replace />
}

function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader title={t('notFound.title')} subtitle={t('notFound.message')} />
      <Link to="/" className={buttonStyles()}>
        {t('notFound.action')}
      </Link>
    </>
  )
}