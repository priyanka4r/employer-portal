import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CapUsageBar } from './CapUsageBar'

const fill = () => document.querySelector('.bar-fill') as HTMLElement

describe('CapUsageBar', () => {
  it('AC-005/AC-008: within cap renders the within state and proportional width', () => {
    render(<CapUsageBar category="everyday_living" used={4505} capLimit={9010} />)
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-label')).toMatch(/within cap/)
    expect(bar.getAttribute('aria-valuenow')).toBe('4505')
    expect(fill().className).toContain('bar-fill--within')
    expect(fill().style.width).toBe('50%')
  })

  it('AC-006: near cap (>=80%, <100%) renders the near state with accessible label', () => {
    render(<CapUsageBar category="everyday_living" used={8108} capLimit={9010} />)
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-label')).toMatch(/near cap/)
    expect(fill().className).toContain('bar-fill--near')
  })

  it('AC-007: cap reached (>=100%) renders reached state and does not overflow (clamped to 100%)', () => {
    render(<CapUsageBar category="everyday_living" used={9010} capLimit={9010} />)
    const bar = screen.getByRole('progressbar')
    expect(bar.getAttribute('aria-label')).toMatch(/cap reached/)
    expect(fill().className).toContain('bar-fill--reached')
    expect(fill().style.width).toBe('100%')
  })

  it('EC-003: over-cap usage clamps the bar width to 100%', () => {
    render(<CapUsageBar category="everyday_living" used={13515} capLimit={9010} />)
    expect(fill().style.width).toBe('100%')
    expect(fill().className).toContain('bar-fill--reached')
  })

  it('EC-001: zero usage is within cap with zero width', () => {
    render(<CapUsageBar category="meal_entertainment" used={0} capLimit={2650} />)
    expect(fill().className).toContain('bar-fill--within')
    expect(fill().style.width).toBe('0%')
  })

  it('EC-001: a zero cap limit is treated as reached without NaN', () => {
    render(<CapUsageBar category="meal_entertainment" used={0} capLimit={0} />)
    expect(fill().className).toContain('bar-fill--reached')
    expect(fill().style.width).toBe('100%')
  })
})
