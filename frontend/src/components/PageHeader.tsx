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
        <Link to={back.to} className="mb-3 inline-block font-medium text-navy-700 hover:underline">
          <span aria-hidden="true">← </span>
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold wrap-anywhere">{title}</h1>
          {subtitle && <div className="mt-2 max-w-2xl text-lg text-neutral-600">{subtitle}</div>}
        </div>
        {action}
      </div>
    </header>
  )
}