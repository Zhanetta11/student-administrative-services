import type { ReactNode } from 'react'

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 bg-white px-6 py-12 text-center text-neutral-600">
      <p>{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
