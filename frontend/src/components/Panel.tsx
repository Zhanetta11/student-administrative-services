import { useId, type ReactNode } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="rounded-lg border border-neutral-200 bg-white p-6">
      <h2 id={titleId} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}