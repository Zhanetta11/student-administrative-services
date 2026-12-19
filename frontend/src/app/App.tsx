import { useTranslation } from 'react-i18next'
import { Link, Navigate, Route, Routes } from 'react-router'
import { useErrorMessage } from '../api/useErrorMessage'
import { Alert } from '../components/Alert'
import { Loading } from '../components/AsyncContent'
import { Button, buttonStyles } from '../components/Button'
import { PageHeader } from '../components/PageHeader'
import { AdminOverviewPage } from '../features/admin/AdminOverviewPage'
import { EditDepartmentPage, NewDepartmentPage } from '../features/admin/DepartmentEditorPage'
import { DepartmentsPage } from '../features/admin/DepartmentsPage'
import { EditServicePage, NewServicePage } from '../features/admin/ServiceEditorPage'
import { ServicesManagementPage } from '../features/admin/ServicesManagementPage'
import { useAuth, useCurrentUser } from '../features/auth/AuthContext'
import { LoginPage } from '../features/auth/LoginPage'
import { HOME_PATHS, ProtectedRoute } from '../features/auth/ProtectedRoute'
import { MyRequestsPage } from '../features/requests/MyRequestsPage'
import { NewRequestPage } from '../features/requests/NewRequestPage'
import { RequestDetailsPage } from '../features/requests/RequestDetailsPage'
import { StudentDashboardPage } from '../features/requests/StudentDashboardPage'
import { ServiceDetailsPage } from '../features/services/ServiceDetailsPage'
import { ServicesPage } from '../features/services/ServicesPage'
import { StaffDashboardPage } from '../features/staff/StaffDashboardPage'
import { StaffRequestPage } from '../features/staff/StaffRequestPage'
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
          <Route element={<ProtectedRoute role="STUDENT" />}>
            <Route path="/dashboard" element={<StudentDashboardPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/services/:id" element={<ServiceDetailsPage />} />
            <Route path="/services/:id/apply" element={<NewRequestPage />} />
            <Route path="/requests" element={<MyRequestsPage />} />
            <Route path="/requests/:id" element={<RequestDetailsPage />} />
          </Route>
          <Route element={<ProtectedRoute role="STAFF" />}>
            <Route path="/staff" element={<StaffDashboardPage />} />
            <Route path="/staff/requests/:id" element={<StaffRequestPage />} />
          </Route>
          <Route element={<ProtectedRoute role="ADMIN" />}>
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/services" element={<ServicesManagementPage />} />
            <Route path="/admin/services/new" element={<NewServicePage />} />
            <Route path="/admin/services/:id" element={<EditServicePage />} />
            <Route path="/admin/departments" element={<DepartmentsPage />} />
            <Route path="/admin/departments/new" element={<NewDepartmentPage />} />
            <Route path="/admin/departments/:id" element={<EditDepartmentPage />} />
          </Route>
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