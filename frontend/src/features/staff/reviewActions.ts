import type { RequestStatus } from '../../types/api'

export type ReviewState = 'claimable' | 'deciding' | 'resumable' | 'waitingForStudent' | 'assignedToOther' | 'finalized'

interface ReviewableRequest {
  status: RequestStatus
  reviewerId: number | null
}

export function getReviewState({ status, reviewerId }: ReviewableRequest, userId: number): ReviewState {
  if (status === 'APPROVED' || status === 'REJECTED' || status === 'CANCELLED') return 'finalized'
  if (reviewerId === null) return 'claimable'
  if (reviewerId !== userId) return 'assignedToOther'
  if (status === 'UNDER_REVIEW') return 'deciding'
  if (status === 'RESUBMITTED') return 'resumable'
  return 'waitingForStudent'
}
