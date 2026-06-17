import { describe, it, expect } from 'vitest'
import { capUsageState } from './capThresholds'

describe('capUsageState (display cue only)', () => {
  it('AC-008: below 80% is within cap', () => {
    expect(capUsageState(4505, 9010)).toBe('within') // 50%
    expect(capUsageState(0, 9010)).toBe('within')
    expect(capUsageState(7207, 9010)).toBe('within') // ~79.9%
  })

  it('AC-006: at or above 80% and below 100% is near cap', () => {
    expect(capUsageState(7208, 9010)).toBe('near') // 80%
    expect(capUsageState(8559, 9010)).toBe('near') // ~95%
  })

  it('AC-007: at or above 100% is cap reached', () => {
    expect(capUsageState(9010, 9010)).toBe('reached') // 100%
    expect(capUsageState(13515, 9010)).toBe('reached') // 150%
  })

  it('EC-001: a non-positive limit is treated as cap reached (no divide-by-zero)', () => {
    expect(capUsageState(0, 0)).toBe('reached')
    expect(capUsageState(100, 0)).toBe('reached')
  })
})
