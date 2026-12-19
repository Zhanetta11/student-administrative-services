import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router'
import { useErrorMessage } from '../api/useErrorMessage'
import { Alert } from '../components/Alert'
import { BrandMark } from '../components/BrandMark'
import { useAuth, useCurrentUser } from '../features/auth/AuthContext'
import { HOME_PATHS } from '../features/auth/ProtectedRoute'

const NAVIGATION = {
  STUDENT: [
    { to: '/dashboard', label: 'nav.dashboard' },
    { to: '/services', label: 'nav.services' },
    { to: '/requests', label: 'nav.myRequests' },
  ],
  STAFF: [{ to: '/staff', label: 'nav.queue' }],
  ADMIN: [{ to: '/admin', label: 'nav.overview' }],
} as const

export function AppLayout() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { signOut } = useAuth()
  const user = useCurrentUser()
  const [signingOut, setSigningOut] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)

  async function handleSignOut() {
    setSigningOut(true)
    setFailure(null)
    try {
      await signOut()
    } catch (error) {
      setFailure(errorMessage(error))
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-dvh">
      <a href="#content" className="sr-only z-10 bg-white px-4 py-2 font-semibold text-navy-800 focus:not-sr-only focus:absolute">
        {t('app.skipToContent')}
      </a>
      <header className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-3 px-4 pt-4 sm:px-6 lg:flex-nowrap lg:pt-0">
          <Link to={HOME_PATHS[user.role]} className="flex items-center gap-3 focus-visible:outline-white">
            <BrandMark className="size-8 shrink-0" />
            <span className="hidden font-serif text-lg leading-tight font-semibold sm:block">{t('app.name')}</span>
          </Link>
          <div className="flex items-center gap-4 lg:order-last">
            <div className="text-right leading-tight">
              <p className="font-semibold">{`${user.firstName} ${user.lastName}`}</p>
              <p className="text-sm text-navy-200">{user.departmentName ?? t(`roles.${user.role}`)}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="min-h-10 rounded-md border border-navy-300 px-3 font-semibold whitespace-nowrap transition-colors hover:bg-navy-700 focus-visible:outline-white"
            >
              {signingOut ? t('nav.signingOut') : t('nav.signOut')}
            </button>
          </div>
          <nav aria-label={t('app.mainNavigation')} className="w-full lg:mr-auto lg:w-auto">
            <ul className="flex gap-6">
              {NAVIGATION[user.role].map(({ to, label }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    className="block border-b-4 border-transparent py-3 font-semibold whitespace-nowrap text-navy-100 hover:text-white focus-visible:outline-white aria-[current=page]:border-white aria-[current=page]:text-white lg:pt-5 lg:pb-4"
                  >
                    {t(label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-10 outline-none sm:px-6">
        {failure && (
          <div className="mb-6">
            <Alert tone="error">{failure}</Alert>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
