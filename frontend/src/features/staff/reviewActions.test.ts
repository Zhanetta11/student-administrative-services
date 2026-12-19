import { describe, expect, it } from 'vitest'
import { getReviewState, type ReviewState } from './reviewActions'
import type { RequestStatus } from '../../types/api'

const ME = 1
const COLLEAGUE = 2

describe('getReviewState', () => {
  it.each<[RequestStatus, number | null, ReviewState]>([
    ['SUBMITTED', null, 'claimable'],
    ['UNDER_REVIEW', ME, 'deciding'],
    ['NEEDS_REVISION', ME, 'waitingForStudent'],
    ['RESUBMITTED', ME, 'resumable'],
    ['UNDER_REVIEW', COLLEAGUE, 'assignedToOther'],
    ['RESUBMITTED', COLLEAGUE, 'assignedToOther'],
    ['APPROVED', ME, 'finalized'],
    ['REJECTED', COLLEAGUE, 'finalized'],
  ])('%s with reviewer %s is %s', (status, reviewerId, expected) => {
    expect(getReviewState({ status, reviewerId }, ME)).toBe(expected)
  })
})
