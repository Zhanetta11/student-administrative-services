import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, setUnauthorizedHandler } from '../../api/client'
import { authApi } from '../../api/endpoints'
import type { CurrentUser } from '../../types/api'

type SignOutReason = 'expired' | 'signedOut'

interface AuthContextValue {
  user: CurrentUser | null
  loading: boolean
  error: unknown
  signOutReason: SignOutReason | null
  restoreSession: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [signOutReason, setSignOutReason] = useState<SignOutReason | null>(null)
  const signedIn = useRef(false)

  const updateUser = useCallback((nextUser: CurrentUser | null, reason: SignOutReason | null) => {
    signedIn.current = nextUser !== null
    setUser(nextUser)
    setSignOutReason(reason)
  }, [])

  const restoreSession = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      updateUser(await authApi.me(), null)
    } catch (failure) {
      if (!(failure instanceof ApiError && failure.status === 401)) setError(failure)
    } finally {
      setLoading(false)
    }
  }, [updateUser])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (signedIn.current) updateUser(null, 'expired')
    })
    void restoreSession()
  }, [restoreSession, updateUser])

  const signIn = useCallback(
    async (email: string, password: string) => updateUser(await authApi.login(email, password), null),
    [updateUser],
  )

  const signOut = useCallback(async () => {
    await authApi.logout()
    updateUser(null, 'signedOut')
  }, [updateUser])

  const value = useMemo(
    () => ({ user, loading, error, signOutReason, restoreSession, signIn, signOut }),
    [user, loading, error, signOutReason, restoreSession, signIn, signOut],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export function useCurrentUser() {
  const { user } = useAuth()
  if (!user) throw new Error('useCurrentUser must be used inside a protected route')
  return user
}