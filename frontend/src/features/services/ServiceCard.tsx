import { Building2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { buttonStyles } from '../../components/Button'
import type { AdministrativeService } from '../../types/api'

export function ServiceCard({ service }: { service: AdministrativeService }) {
  const { t } = useTranslation()

  return (
    <article className="flex h-full flex-col rounded-lg border border-neutral-200 bg-white p-5 sm:p-6">
      <h2 className="text-xl leading-snug font-semibold">{service.name}</h2>
      <p className="mt-2 flex items-center gap-2 text-sm text-neutral-600">
        <Building2 aria-hidden="true" className="size-4 shrink-0" />
        {service.department.name}
      </p>
      <p className="mt-4 mb-6">{service.description ?? t('services.noDescription')}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-neutral-200 pt-4">
        <Link
          to={`/services/${service.id}/apply`}
          aria-label={t('services.applyFor', { name: service.name })}
          className={buttonStyles('secondary')}
        >
          {t('services.apply')}
        </Link>
        <Link
          to={`/services/${service.id}`}
          aria-label={t('services.detailsOf', { name: service.name })}
          className="py-2 font-semibold text-brand-700 hover:text-brand-800 hover:underline"
        >
          {t('services.details')}
        </Link>
      </div>
    </article>
  )
}