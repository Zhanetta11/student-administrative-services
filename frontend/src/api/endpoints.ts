import type {
  AdministrativeService,
  CurrentUser,
  DepartmentContent,
  DepartmentDetails,
  ManagedService,
  RequestContent,
  RequestDetails,
  RequestSummary,
  ServiceContent,
} from '../types/api'
import { get, post, put } from './client'

export const authApi = {
  me: () => get<CurrentUser>('/auth/me'),
  login: (email: string, password: string) => post<CurrentUser>('/auth/login', { email, password }),
  logout: () => post<void>('/auth/logout'),
}

export const servicesApi = {
  list: () => get<AdministrativeService[]>('/services'),
  details: (id: string) => get<AdministrativeService>(`/services/${encodeURIComponent(id)}`),
}

export const studentRequestsApi = {
  list: () => get<RequestSummary[]>('/requests'),
  details: (id: string) => get<RequestDetails>(`/requests/${encodeURIComponent(id)}`),
  submit: (serviceId: number, content: RequestContent) =>
    post<RequestDetails>('/requests', { serviceId, ...content }),
  resubmit: (id: number, content: RequestContent) =>
    post<RequestDetails>(`/requests/${id}/resubmit`, content),
}

export const staffRequestsApi = {
  list: () => get<RequestSummary[]>('/staff/requests'),
  details: (id: string) => get<RequestDetails>(`/staff/requests/${encodeURIComponent(id)}`),
  claim: (id: number) => post<RequestDetails>(`/staff/requests/${id}/claim`),
  resume: (id: number) => post<RequestDetails>(`/staff/requests/${id}/resume`),
  approve: (id: number, comment: string | null) =>
    post<RequestDetails>(`/staff/requests/${id}/approve`, { comment }),
  reject: (id: number, comment: string) =>
    post<RequestDetails>(`/staff/requests/${id}/reject`, { comment }),
  requestRevision: (id: number, comment: string) =>
    post<RequestDetails>(`/staff/requests/${id}/request-revision`, { comment }),
}

export const adminDepartmentsApi = {
  list: () => get<DepartmentDetails[]>('/admin/departments'),
  details: (id: string) => get<DepartmentDetails>(`/admin/departments/${encodeURIComponent(id)}`),
  create: (content: DepartmentContent) => post<DepartmentDetails>('/admin/departments', content),
  update: (id: string, content: DepartmentContent) =>
    put<DepartmentDetails>(`/admin/departments/${encodeURIComponent(id)}`, content),
}

export const adminServicesApi = {
  list: () => get<ManagedService[]>('/admin/services'),
  details: (id: string) => get<ManagedService>(`/admin/services/${encodeURIComponent(id)}`),
  create: (content: ServiceContent) => post<ManagedService>('/admin/services', content),
  update: (id: string, content: ServiceContent) =>
    put<ManagedService>(`/admin/services/${encodeURIComponent(id)}`, content),
  setActive: (id: number, active: boolean) =>
    post<ManagedService>(`/admin/services/${id}/${active ? 'activate' : 'deactivate'}`),
}
