import { Files, Inbox, Landmark, LayoutDashboard } from 'lucide-react'

export const NAVIGATION = {
  STUDENT: [
    { to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/services', label: 'nav.services', icon: Landmark },
    { to: '/requests', label: 'nav.myRequests', icon: Files },
  ],
  STAFF: [{ to: '/staff', label: 'nav.queue', icon: Inbox }],
  ADMIN: [{ to: '/admin', label: 'nav.overview', icon: LayoutDashboard }],
} as const