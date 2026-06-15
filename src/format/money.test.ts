import { describe, it, expect } from 'vitest'
import { formatAud } from './money'

describe('formatAud', () => {
  it('formats whole dollars with the AUD symbol and two decimals', () => {
    expect(formatAud(9010)).toBe('$9,010.00')
  })
  it('formats cents', () => {
    expect(formatAud(3445.5)).toBe('$3,445.50')
  })
  it('formats zero', () => {
    expect(formatAud(0)).toBe('$0.00')
  })
})
