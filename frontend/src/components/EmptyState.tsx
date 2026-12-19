import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-neutral-200 bg-white px-6 py-12 text-center">
      <Inbox aria-hidden="true" strokeWidth={1.5} className="size-8 text-neutral-400" />
      <p className="mt-3 text-neutral-700">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}