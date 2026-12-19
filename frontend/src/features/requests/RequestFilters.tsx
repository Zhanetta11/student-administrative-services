import { useTranslation } from 'react-i18next'
import { SearchField, SelectField } from '../../components/fields'
import { FILTER_STATUSES } from './filters'

interface RequestFiltersProps {
  searchLabel: string
  query: string
  status: string
  onQueryChange: (query: string) => void
  onStatusChange: (status: string) => void
}

export function RequestFilters({ searchLabel, query, status, onQueryChange, onStatusChange }: RequestFiltersProps) {
  const { t } = useTranslation()

  return (
    <div className="mb-5 grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
      <SearchField label={searchLabel} value={query} onChange={onQueryChange} />
      <SelectField label={t('requests.status')} value={status} onChange={(event) => onStatusChange(event.target.value)}>
        <option value="">{t('requests.allStatuses')}</option>
        {FILTER_STATUSES.map((value) => (
          <option key={value} value={value}>
            {t(`status.${value}`)}
          </option>
        ))}
      </SelectField>
    </div>
  )
}