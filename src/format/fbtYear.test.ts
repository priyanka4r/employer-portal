import { describe, it, expect } from 'vitest'
import { isValidFbtYear, formatFbtYear } from './fbtYear'

describe('isValidFbtYear', () => {
  it('accepts YYYY-YY', () => {
    expect(isValidFbtYear('2026-27')).toBe(true)
  })
  it('rejects other formats', () => {
    expect(isValidFbtYear('2026')).toBe(false)
    expect(isValidFbtYear('2026/27')).toBe(false)
    expect(isValidFbtYear('')).toBe(false)
  })
})

describe('formatFbtYear', () => {
  it('presents a valid year with an en dash', () => {
    expect(formatFbtYear('2026-27')).toBe('FBT 2026–27')
  })
  it('returns the input unchanged when invalid', () => {
    expect(formatFbtYear('bad')).toBe('bad')
  })
})
