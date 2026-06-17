/**
 * Presentation-only cap-usage display cues. These ratios drive the colour and
 * label of the cap-usage progress bar; they are NOT cap-enforcement rules and
 * never decide whether a transaction is allowed. The salary-packaging service
 * remains the sole cap authority (see spec BR-001/BR-002).
 */
export const NEAR_CAP_RATIO = 0.8
export const CAP_REACHED_RATIO = 1.0

export type CapUsageStateName = 'within' | 'near' | 'reached'

/**
 * Maps used/limit to a display state. A non-positive limit is treated as
 * cap-reached (no headroom) and avoids any division by zero.
 */
export function capUsageState(used: number, capLimit: number): CapUsageStateName {
  if (capLimit <= 0) return 'reached'
  const pct = used / capLimit
  if (pct >= CAP_REACHED_RATIO) return 'reached'
  if (pct >= NEAR_CAP_RATIO) return 'near'
  return 'within'
}
