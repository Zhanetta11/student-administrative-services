import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type Tone = 'error' | 'success' | 'warning' | 'info'

const TONES: Record<Tone, { styles: string; iconStyles: string; icon: LucideIcon }> = {
  error: { styles: 'border-red-200 bg-red-50 text-red-900', iconStyles: 'text-red-700', icon: CircleAlert },
  success: {
    styles: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    iconStyles: 'text-emerald-700',
    icon: CircleCheck,
  },
  warning: {
    styles: 'border-attention-200 bg-attention-50 text-attention-900',
    iconStyles: 'text-attention-600',
    icon: TriangleAlert,
  },
  info: { styles: 'border-brand-200 bg-brand-50 text-navy-800', iconStyles: 'text-brand-700', icon: Info },
}

export function Alert({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { styles, iconStyles, icon: Icon } = TONES[tone]

  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex gap-3 rounded-lg border px-4 py-3 ${styles}`}>
      <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${iconStyles}`} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}