import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'

interface SectionHeaderProps {
  id: string
  title: string
  link?: { to: string; label: string }
}

export function SectionHeader({ id, title, link }: SectionHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 id={id} className="text-xl font-semibold">
        {title}
      </h2>
      {link && (
        <Link
          to={link.to}
          className="inline-flex items-center gap-1.5 py-1 font-semibold text-brand-700 hover:text-brand-800 hover:underline"
        >
          {link.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </div>
  )
}