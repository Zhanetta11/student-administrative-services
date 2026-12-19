import type { RequestStatus, RequestSummary } from '../../types/api'

export const IN_PROGRESS: RequestStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED']
export const COMPLETED: RequestStatus[] = ['APPROVED', 'REJECTED', 'CANCELLED']

export const FILTER_STATUSES: RequestStatus[] = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'NEEDS_REVISION',
  'RESUBMITTED',
  'APPROVED',
  'REJECTED',
]

export function countByStatus(requests: RequestSummary[], statuses: RequestStatus[]) {
  return requests.filter((request) => statuses.includes(request.status)).length
}

export function filterRequests(requests: RequestSummary[], query: string, status: string) {
  const normalizedQuery = query.trim().toLowerCase()

  return requests.filter(
    (request) =>
      (!status || request.status === status) &&
      [request.subject, request.serviceName, request.studentName].some((value) =>
        value.toLowerCase().includes(normalizedQuery),
      ),
  )
}