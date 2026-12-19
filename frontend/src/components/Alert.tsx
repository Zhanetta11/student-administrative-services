import type { ReactNode } from 'react'

type Tone = 'error' | 'success' | 'warning' | 'info'

const TONES: Record<Tone, string> = {
  error: 'border-red-200 bg-red-50 text-red-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-300 bg-amber-50 text-amber-950',
  info: 'border-navy-200 bg-navy-50 text-navy-900',
}

export function Alert({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 ${TONES[tone]}`}>
      {children}
    </div>
  )
}