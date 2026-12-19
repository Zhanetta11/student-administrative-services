interface Stat {
  label: string
  value: number
  needsAttention?: boolean
}

export function StatList({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 sm:flex">
      {stats.map(({ label, value, needsAttention = false }) => (
        <div key={label} className="flex-1 bg-white px-5 py-4">
          <dt className="text-neutral-600">{label}</dt>
          <dd
            className={`font-serif text-3xl font-semibold tabular-nums ${needsAttention ? 'text-attention-600' : 'text-navy-900'}`}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
