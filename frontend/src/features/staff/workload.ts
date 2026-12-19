import type { RequestStatus, RequestSummary } from '../../types/api'
import { getReviewState } from './reviewActions'

export const VIEWS = ['unassigned', 'decision', 'waiting', 'mine', 'all'] as const
export type View = (typeof VIEWS)[number]

const DAY = 24 * 60 * 60 * 1000
const AWAITING_STAFF: RequestStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'RESUBMITTED']

function isInView(request: RequestSummary, view: View, userId: number) {
  const state = getReviewState(request, userId)
  switch (view) {
    case 'unassigned':
      return state === 'claimable'
    case 'decision':
      return state === 'deciding' || state === 'resumable'
    case 'waiting':
      return state === 'waitingForStudent'
    case 'mine':
      return request.reviewerId === userId
    case 'all':
      return true
  }
}

export function requestsInView(requests: RequestSummary[], view: View, userId: number) {
  const matches = requests.filter((request) => isInView(request, view, userId))
  if (view === 'mine' || view === 'all') return matches
  return matches.sort((first, second) => Date.parse(first.updatedAt) - Date.parse(second.updatedAt))
}

export function daysAwaitingStaff({ status, updatedAt }: RequestSummary, now = Date.now()) {
  if (!AWAITING_STAFF.includes(status)) return null
  return Math.max(0, Math.floor((now - Date.parse(updatedAt)) / DAY))
}