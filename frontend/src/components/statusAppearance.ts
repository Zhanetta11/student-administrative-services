import { Ban, Check, FilePen, FileSearch, Redo2, Send, SquarePen, X, type LucideIcon } from 'lucide-react'
import type { RequestStatus } from '../types/api'

interface StatusAppearance {
  icon: LucideIcon
  badge: string
  marker: string
}

const NEUTRAL = {
  badge: 'border-neutral-300 bg-neutral-100 text-neutral-700',
  marker: 'border-neutral-300 bg-white text-neutral-600',
}

const ACTIVE = {
  badge: 'border-brand-200 bg-brand-50 text-brand-800',
  marker: 'border-brand-200 bg-brand-50 text-brand-700',
}

export const STATUS_APPEARANCE: Record<RequestStatus, StatusAppearance> = {
  DRAFT: { icon: FilePen, ...NEUTRAL },
  SUBMITTED: { icon: Send, ...NEUTRAL },
  UNDER_REVIEW: { icon: FileSearch, ...ACTIVE },
  NEEDS_REVISION: {
    icon: SquarePen,
    badge: 'border-attention-200 bg-attention-50 text-attention-900',
    marker: 'border-attention-200 bg-attention-50 text-attention-600',
  },
  RESUBMITTED: { icon: Redo2, ...ACTIVE },
  APPROVED: {
    icon: Check,
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    marker: 'border-emerald-700 bg-emerald-700 text-white',
  },
  REJECTED: {
    icon: X,
    badge: 'border-red-200 bg-red-50 text-red-900',
    marker: 'border-red-700 bg-red-700 text-white',
  },
  CANCELLED: { icon: Ban, ...NEUTRAL },
}