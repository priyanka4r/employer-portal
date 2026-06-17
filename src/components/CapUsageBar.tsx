import { capUsageState } from '../display/capThresholds'

interface CapUsageBarProps {
  /** Human-readable category label, used in the accessible name. */
  category: string
  used: number
  capLimit: number
}

const STATE_WORD = {
  within: 'within cap',
  near: 'near cap',
  reached: 'cap reached',
} as const

/**
 * Presentational cap-usage bar. Width is derived from used/limit and clamped to
 * 100% so it never overflows the track (FR-008). The state (within / near /
 * reached) is conveyed by an accessible label as well as colour — never colour
 * alone (WCAG 2.1 AA). Holds no cap rules; the figures originate from the service.
 */
export function CapUsageBar({ category, used, capLimit }: CapUsageBarProps) {
  const state = capUsageState(used, capLimit)
  const widthPct = capLimit > 0 ? Math.min((used / capLimit) * 100, 100) : 100

  return (
    <div
      className="bar"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={capLimit}
      aria-valuenow={used}
      aria-label={`${category} — ${STATE_WORD[state]}`}
    >
      <div className={`bar-fill bar-fill--${state}`} style={{ width: `${widthPct}%` }} />
    </div>
  )
}
