import { describe, it, expect } from 'vitest'
import { employeeLabel, employerLabel } from './employee'

describe('employeeLabel (AC-001/AC-002, FR-002)', () => {
  it('returns the full name when present', () => {
    expect(employeeLabel({ employee_id: 'EMP001', full_name: 'Sarah Nguyen' })).toBe('Sarah Nguyen')
  })

  it('falls back to the id when the name is absent, empty, or whitespace', () => {
    expect(employeeLabel({ employee_id: 'EMP001' })).toBe('EMP001')
    expect(employeeLabel({ employee_id: 'EMP001', full_name: '' })).toBe('EMP001')
    expect(employeeLabel({ employee_id: 'EMP001', full_name: '   ' })).toBe('EMP001')
  })
})

describe('employerLabel (AC-001, FR-002)', () => {
  it('returns the employer name when present, else the id', () => {
    expect(employerLabel({ employer_id: 'ORG_88421', employer_name: 'Beyond Bank' })).toBe('Beyond Bank')
    expect(employerLabel({ employer_id: 'ORG_88421' })).toBe('ORG_88421')
    expect(employerLabel({ employer_id: 'ORG_88421', employer_name: '  ' })).toBe('ORG_88421')
  })
})
