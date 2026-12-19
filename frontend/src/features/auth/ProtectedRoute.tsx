import { Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '../../types/api'
import { useAuth } from './AuthContext'

export const HOME_PATHS: Record<Role, string> = {
  STUDENT: '/dashboard',
  STAFF: '/staff',
  ADMIN: '/admin',
}

export function ProtectedRoute({ role }: { role?: Role }) {
  const { user, signOutReason } = useAuth()
  const location = useLocation()

  if (!user) {
    const from = signOutReason === 'signedOut' ? undefined : location.pathname + location.search
    return <Navigate to="/login" replace state={{ from }} />
  }
  if (role && user.role !== role) {
    return <Navigate to={HOME_PATHS[user.role]} replace />
  }
  return <Outlet />
}