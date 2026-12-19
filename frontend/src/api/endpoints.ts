import type {
  AdministrativeService,
  CurrentUser,
  RequestContent,
  RequestDetails,
  RequestSummary,
} from '../types/api'
import { get, post } from './client'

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