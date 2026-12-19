import { Building2, Files, Inbox, Landmark, LayoutDashboard } from 'lucide-react'

export const NAVIGATION = {
  STUDENT: [
    { to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/services', label: 'nav.services', icon: Landmark },
    { to: '/requests', label: 'nav.myRequests', icon: Files },
  ],
  STAFF: [{ to: '/staff', label: 'nav.queue', icon: Inbox }],
  ADMIN: [
    { to: '/admin', label: 'nav.overview', icon: LayoutDashboard },
    { to: '/admin/services', label: 'nav.services', icon: Landmark },
    { to: '/admin/departments', label: 'nav.departments', icon: Building2 },
  ],
} as const