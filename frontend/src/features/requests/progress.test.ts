import { describe, expect, it } from 'vitest'
import type { RequestStatus } from '../../types/api'
import { getProgress } from './progress'

describe('getProgress', () => {
  it.each<[RequestStatus, string[]]>([
    ['SUBMITTED', ['current', 'upcoming', 'upcoming']],
    ['UNDER_REVIEW', ['completed', 'current', 'upcoming']],
    ['NEEDS_REVISION', ['completed', 'current', 'upcoming']],
    ['RESUBMITTED', ['completed', 'current', 'upcoming']],
    ['APPROVED', ['completed', 'completed', 'current']],
    ['REJECTED', ['completed', 'completed', 'current']],
    ['CANCELLED', []],
  ])('%s is shown as %j', (status, expected) => {
    expect(getProgress(status).map(({ state }) => state)).toEqual(expected)
  })
})