export type Role = 'STUDENT' | 'STAFF' | 'ADMIN'

export type RequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'NEEDS_REVISION'
  | 'RESUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'

export interface CurrentUser {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
  departmentId: number | null
  departmentName: string | null
}

export interface CsrfToken {
  headerName: string
  parameterName: string
  token: string
}

export interface AdministrativeService {
  id: number
  name: string
  description: string | null
  department: { id: number; name: string }
}

export interface DepartmentDetails {
  id: number
  name: string
  description: string | null
}

export interface DepartmentContent {
  name: string
  description: string
}

export interface ManagedService extends AdministrativeService {
  active: boolean
}

export interface ServiceContent {
  name: string
  description: string
  departmentId: number
}

export interface RequestSummary {
  id: number
  subject: string
  status: RequestStatus
  serviceName: string
  studentName: string
  reviewerId: number | null
  reviewerName: string | null
  createdAt: string
  updatedAt: string
}

export interface RequestHistoryEntry {
  oldStatus: RequestStatus | null
  newStatus: RequestStatus
  comment: string | null
  changedBy: string
  createdAt: string
}

export interface RequestDetails {
  id: number
  subject: string
  description: string
  status: RequestStatus
  service: AdministrativeService
  studentName: string
  studentEmail: string
  reviewerId: number | null
  reviewerName: string | null
  createdAt: string
  updatedAt: string
  history: RequestHistoryEntry[]
}

export interface RequestContent {
  subject: string
  description: string
}
