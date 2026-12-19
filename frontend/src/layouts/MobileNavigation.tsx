import { Menu, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Sidebar } from './Sidebar'

const ICON_BUTTON =
  'flex size-11 items-center justify-center rounded-md transition-colors hover:bg-navy-700 focus-visible:outline-white'

interface MobileNavigationProps {
  signingOut: boolean
  onSignOut: () => void
}

export function MobileNavigation({ signingOut, onSignOut }: MobileNavigationProps) {
  const { t } = useTranslation()
  const dialog = useRef<HTMLDialogElement>(null)
  const close = () => dialog.current?.close()

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 64rem)')
    const closeOnDesktop = () => {
      if (desktop.matches) dialog.current?.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  return (
    <header className="sticky top-0 z-10 flex items-center gap-1 bg-navy-900 px-2 py-1.5 text-white lg:hidden">
      <button
        type="button"
        aria-label={t('nav.openMenu')}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className={ICON_BUTTON}
      >
        <Menu aria-hidden="true" />
      </button>
      <span className="truncate font-serif font-semibold">{t('app.name')}</span>

      <dialog
        ref={dialog}
        aria-label={t('app.mainNavigation')}
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] backdrop:bg-navy-900/50"
      >
        <button
          type="button"
          aria-label={t('nav.closeMenu')}
          onClick={close}
          className={`${ICON_BUTTON} absolute top-4 right-3 text-white`}
        >
          <X aria-hidden="true" />
        </button>
        <Sidebar
          signingOut={signingOut}
          onSignOut={() => {
            close()
            onSignOut()
          }}
          onNavigate={close}
        />
      </dialog>
    </header>
  )
}