import type { RequestStatus } from '../../types/api'

const STEPS = ['submission', 'review', 'decision'] as const

const CURRENT_STEP: Record<RequestStatus, number | null> = {
  DRAFT: null,
  SUBMITTED: 0,
  UNDER_REVIEW: 1,
  NEEDS_REVISION: 1,
  RESUBMITTED: 1,
  APPROVED: 2,
  REJECTED: 2,
  CANCELLED: null,
}

type StepState = 'completed' | 'current' | 'upcoming'

export function getProgress(status: RequestStatus): { step: (typeof STEPS)[number]; state: StepState }[] {
  const current = CURRENT_STEP[status]
  if (current === null) return []

  return STEPS.map((step, index) => ({
    step,
    state: index < current ? 'completed' : index === current ? 'current' : 'upcoming',
  }))
}