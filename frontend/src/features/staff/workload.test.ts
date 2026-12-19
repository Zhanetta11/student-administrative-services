import { describe, expect, it } from 'vitest'
import type { RequestStatus, RequestSummary } from '../../types/api'
import { daysAwaitingStaff, requestsInView, type View } from './workload'

const ME = 1
const COLLEAGUE = 2

function request(id: number, status: RequestStatus, reviewerId: number | null, updatedAt: string): RequestSummary {
  return {
    id,
    subject: 'Subject',
    status,
    serviceName: 'Service',
    studentName: 'Student',
    reviewerId,
    reviewerName: null,
    createdAt: updatedAt,
    updatedAt,
  }
}

const requests = [
  request(1, 'SUBMITTED', null, '2026-12-19T10:00:00Z'),
  request(2, 'SUBMITTED', null, '2026-12-15T10:00:00Z'),
  request(3, 'UNDER_REVIEW', ME, '2026-12-18T10:00:00Z'),
  request(4, 'RESUBMITTED', ME, '2026-12-17T10:00:00Z'),
  request(5, 'NEEDS_REVISION', ME, '2026-12-16T10:00:00Z'),
  request(6, 'APPROVED', ME, '2026-12-14T10:00:00Z'),
  request(7, 'UNDER_REVIEW', COLLEAGUE, '2026-12-13T10:00:00Z'),
]

describe('requestsInView', () => {
  it.each<[View, number[]]>([
    ['unassigned', [2, 1]],
    ['decision', [4, 3]],
    ['waiting', [5]],
    ['mine', [3, 4, 5, 6]],
    ['all', [1, 2, 3, 4, 5, 6, 7]],
  ])('%s contains %j', (view, expected) => {
    expect(requestsInView(requests, view, ME).map(({ id }) => id)).toEqual(expected)
  })
})

describe('daysAwaitingStaff', () => {
  const now = Date.parse('2026-12-20T09:00:00Z')

  it('counts full days since the last change', () => {
    expect(daysAwaitingStaff(requests[0], now)).toBe(0)
    expect(daysAwaitingStaff(requests[1], now)).toBe(4)
  })

  it('ignores requests that do not wait for staff', () => {
    expect(daysAwaitingStaff(requests[4], now)).toBeNull()
    expect(daysAwaitingStaff(requests[5], now)).toBeNull()
  })
})
