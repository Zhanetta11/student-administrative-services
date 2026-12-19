import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { BrandMark } from '../components/BrandMark'
import { useCurrentUser } from '../features/auth/AuthContext'
import { HOME_PATHS } from '../features/auth/ProtectedRoute'
import { NAVIGATION } from './navigation'

interface SidebarProps {
  signingOut: boolean
  onSignOut: () => void
  onNavigate?: () => void
}

const ITEM =
  'flex min-h-11 w-full items-center gap-3 rounded-md px-3 font-semibold text-navy-100 transition-colors hover:bg-navy-800 hover:text-white focus-visible:outline-white disabled:opacity-60'

export function Sidebar({ signingOut, onSignOut, onNavigate }: SidebarProps) {
  const { t } = useTranslation()
  const user = useCurrentUser()

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-navy-900 p-4 text-white">
      <Link
        to={HOME_PATHS[user.role]}
        onClick={onNavigate}
        className="mb-6 flex items-center gap-3 rounded-md p-2 pr-12 focus-visible:outline-white lg:pr-2"
      >
        <BrandMark className="size-9 shrink-0" />
        <span className="font-serif text-lg leading-tight font-semibold">{t('app.name')}</span>
      </Link>

      <nav aria-label={t('app.mainNavigation')}>
        <ul className="space-y-1">
          {NAVIGATION[user.role].map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/admin'}
                onClick={onNavigate}
                className={`${ITEM} aria-[current=page]:bg-navy-700 aria-[current=page]:text-white`}
              >
                <Icon aria-hidden="true" className="size-5 shrink-0" />
                {t(label)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto pt-6">
        <div className="border-t border-navy-700 px-3 pt-4 pb-3">
          <p className="font-semibold wrap-anywhere">{`${user.firstName} ${user.lastName}`}</p>
          <p className="text-sm text-navy-200">{user.departmentName ?? t(`roles.${user.role}`)}</p>
        </div>
        <button type="button" onClick={onSignOut} disabled={signingOut} className={ITEM}>
          <LogOut aria-hidden="true" className="size-5 shrink-0" />
          {signingOut ? t('nav.signingOut') : t('nav.signOut')}
        </button>
      </div>
    </div>
  )
}