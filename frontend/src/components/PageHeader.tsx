import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

interface PageHeaderProps {
  title: string
  documentTitle?: string
  subtitle?: ReactNode
  back?: { to: string; label: string }
  action?: ReactNode
}

export function PageHeader({ title, documentTitle = title, subtitle, back, action }: PageHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className="mb-8">
      <title>{`${documentTitle} | ${t('app.name')}`}</title>
      {back && (
        <Link to={back.to} className="mb-3 inline-flex items-center gap-1.5 py-1 font-semibold text-brand-700 hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4.5" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-semibold wrap-anywhere sm:text-3xl">{title}</h1>
          {subtitle && <div className="mt-1.5 max-w-2xl text-neutral-600">{subtitle}</div>}
        </div>
        {action}
      </div>
    </header>
  )
}
