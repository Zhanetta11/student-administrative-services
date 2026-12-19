import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router'
import { useErrorMessage } from '../api/useErrorMessage'
import { Alert } from '../components/Alert'
import { useAuth } from '../features/auth/AuthContext'
import { MobileNavigation } from './MobileNavigation'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const { signOut } = useAuth()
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

  const navigation = { signingOut, onSignOut: () => void handleSignOut() }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only z-20 rounded-md bg-white font-semibold text-navy-800 focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:px-4 focus:py-2"
      >
        {t('app.skipToContent')}
      </a>
      <aside className="sticky top-0 hidden h-dvh lg:block">
        <Sidebar {...navigation} />
      </aside>
      <MobileNavigation {...navigation} />
      <main id="content" tabIndex={-1} className="px-4 py-8 outline-none sm:px-6 lg:px-8 lg:py-10">
        <div className="mx-auto max-w-6xl">
          {failure && (
            <div className="mb-6">
              <Alert tone="error">{failure}</Alert>
            </div>
          )}
          <Outlet />
        </div>
      </main>
    </div>
  )
}
