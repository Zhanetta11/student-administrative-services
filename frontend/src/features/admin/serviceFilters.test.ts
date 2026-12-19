import { describe, expect, it } from 'vitest'
import type { ManagedService } from '../../types/api'
import { filterServices, type ServiceFilters } from './serviceFilters'

const registrar = { id: 1, name: 'Registrar' }
const finance = { id: 12, name: 'Finance' }

const services: ManagedService[] = [
  { id: 1, name: 'Transcript', description: 'Completed courses', department: registrar, active: true },
  { id: 2, name: 'Certificate', description: null, department: registrar, active: false },
  { id: 3, name: 'Tuition Statement', description: 'Paid courses', department: finance, active: true },
]

describe('filterServices', () => {
  it.each<[Partial<ServiceFilters>, number[]]>([
    [{}, [1, 2, 3]],
    [{ query: ' COURSES ' }, [1, 3]],
    [{ departmentId: '1' }, [1, 2]],
    [{ status: 'active' }, [1, 3]],
    [{ status: 'inactive' }, [2]],
    [{ query: 'courses', departmentId: '1', status: 'active' }, [1]],
    [{ query: 'null' }, []],
  ])('%j matches %j', (filters, expected) => {
    const matches = filterServices(services, { query: '', departmentId: '', status: '', ...filters })
    expect(matches.map(({ id }) => id)).toEqual(expected)
  })
})