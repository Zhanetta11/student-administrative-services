interface Stat {
  label: string
  value: number
}

export function StatList({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-lg border border-neutral-200 bg-white sm:flex">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex flex-1 flex-col-reverse justify-end border-neutral-200 px-6 py-5 sm:not-first:border-l">
          <dt className="text-neutral-600">{label}</dt>
          <dd className="font-serif text-3xl font-semibold text-navy-900 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}