import { CircleCheck, CircleOff, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { adminServicesApi } from '../../api/endpoints'
import { useApi } from '../../api/useApi'
import { useErrorMessage } from '../../api/useErrorMessage'
import { Alert } from '../../components/Alert'
import { AsyncContent } from '../../components/AsyncContent'
import { Button, buttonStyles } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { SearchField, SelectField } from '../../components/fields'
import { PageHeader } from '../../components/PageHeader'
import type { ManagedService } from '../../types/api'
import { filterServices } from './serviceFilters'

type Notice = Partial<Record<'created' | 'updated' | 'activated' | 'deactivated', string>>

export function ServicesManagementPage() {
  const { t } = useTranslation()
  const errorMessage = useErrorMessage()
  const services = useApi(adminServicesApi.list)
  const [notice, setNotice] = useState(useLocation().state as Notice | null)
  const [failure, setFailure] = useState<unknown>(null)
  const [changingId, setChangingId] = useState<number | null>(null)

  async function toggle(service: ManagedService) {
    setChangingId(service.id)
    setNotice(null)
    setFailure(null)
    try {
      const changed = await adminServicesApi.setActive(service.id, !service.active)
      services.setData((services.data ?? []).map((item) => (item.id === changed.id ? changed : item)))
      setNotice(changed.active ? { activated: changed.name } : { deactivated: changed.name })
    } catch (error) {
      setFailure(error)
    } finally {
      setChangingId(null)
    }
  }

  return (
    <>
      <PageHeader
        title={t('adminServices.title')}
        subtitle={t('adminServices.subtitle')}
        action={
          <Link to="/admin/services/new" className={buttonStyles()}>
            <Plus aria-hidden="true" />
            {t('adminServices.new')}
          </Link>
        }
      />
      {(notice || failure !== null) && (
        <div className="mb-6">
          {failure !== null ? (
            <Alert tone="error">{errorMessage(failure)}</Alert>
          ) : (
            <Alert tone="success">
              {notice?.created && t('adminServices.created', { name: notice.created })}
              {notice?.updated && t('adminServices.updated', { name: notice.updated })}
              {notice?.activated && t('adminServices.activated', { name: notice.activated })}
              {notice?.deactivated && t('adminServices.deactivated', { name: notice.deactivated })}
            </Alert>
          )}
        </div>
      )}
      <AsyncContent state={services}>
        {(data) =>
          data.length === 0 ? (
            <EmptyState message={t('adminServices.empty')} />
          ) : (
            <ServiceList services={data} changingId={changingId} onToggle={(service) => void toggle(service)} />
          )
        }
      </AsyncContent>
    </>
  )
}

interface ServiceListProps {
  services: ManagedService[]
  changingId: number | null
  onToggle: (service: ManagedService) => void
}

function ServiceList({ services, changingId, onToggle }: ServiceListProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [status, setStatus] = useState('')
  const matches = filterServices(services, { query, departmentId, status })
  const departments = [...new Map(services.map(({ department }) => [department.id, department.name]))].sort(
    ([, first], [, second]) => first.localeCompare(second),
  )

  return (
    <>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_16rem_11rem]">
        <div className="sm:max-lg:col-span-2">
          <SearchField label={t('adminServices.searchLabel')} value={query} onChange={setQuery} />
        </div>
        <SelectField
          label={t('adminServices.department')}
          value={departmentId}
          onChange={(event) => setDepartmentId(event.target.value)}
        >
          <option value="">{t('services.allDepartments')}</option>
          {departments.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <SelectField
          label={t('adminServices.status')}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">{t('requests.allStatuses')}</option>
          <option value="active">{t('adminServices.active')}</option>
          <option value="inactive">{t('adminServices.inactive')}</option>
        </SelectField>
      </div>
      {matches.length === 0 ? (
        <EmptyState message={t('adminServices.noMatches')} />
      ) : (
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {matches.map((service) => (
            <li
              key={service.id}
              className="flex flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="font-semibold text-neutral-900 wrap-anywhere">{service.name}</p>
                  <ActivityBadge active={service.active} />
                </div>
                <p className="text-sm text-neutral-600">{service.department.name}</p>
                <p className="mt-1 line-clamp-2 max-w-3xl wrap-anywhere">
                  {service.description ?? t('adminServices.noDescription')}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  to={`/admin/services/${service.id}`}
                  aria-label={t('adminServices.editNamed', { name: service.name })}
                  className={buttonStyles('secondary')}
                >
                  <Pencil aria-hidden="true" />
                  {t('common.edit')}
                </Link>
                <Button
                  variant="secondary"
                  className="min-w-28"
                  disabled={changingId !== null}
                  aria-label={t(service.active ? 'adminServices.deactivateNamed' : 'adminServices.activateNamed', {
                    name: service.name,
                  })}
                  onClick={() => onToggle(service)}
                >
                  {t(service.active ? 'adminServices.deactivate' : 'adminServices.activate')}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function ActivityBadge({ active }: { active: boolean }) {
  const { t } = useTranslation()
  const Icon = active ? CircleCheck : CircleOff

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-sm font-semibold ${active ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-neutral-300 bg-neutral-100 text-neutral-700'}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {t(active ? 'adminServices.active' : 'adminServices.inactive')}
    </span>
  )
}