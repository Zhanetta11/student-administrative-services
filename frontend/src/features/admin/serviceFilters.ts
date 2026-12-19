import type { ManagedService } from '../../types/api'

export interface ServiceFilters {
  query: string
  departmentId: string
  status: string
}

export function filterServices(services: ManagedService[], { query, departmentId, status }: ServiceFilters) {
  const search = query.trim().toLowerCase()
  return services.filter(
    (service) =>
      `${service.name} ${service.description ?? ''}`.toLowerCase().includes(search) &&
      (!departmentId || String(service.department.id) === departmentId) &&
      (!status || service.active === (status === 'active')),
  )
}