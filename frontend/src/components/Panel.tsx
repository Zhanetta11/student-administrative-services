import { useId, type ReactNode } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="rounded-lg border border-neutral-200 bg-white">
      <h2 id={titleId} className="border-b border-neutral-200 px-5 py-3.5 text-lg font-semibold sm:px-6">
        {title}
      </h2>
      <div className="p-5 sm:p-6">{children}</div>
    </section>
  )
}
