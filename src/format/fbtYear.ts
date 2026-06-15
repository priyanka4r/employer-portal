const FBT_YEAR_RE = /^\d{4}-\d{2}$/

/** True when the value matches the ATO FBT-year format `YYYY-YY` (e.g. "2026-27"). */
export function isValidFbtYear(value: string): boolean {
  return FBT_YEAR_RE.test(value)
}

/** Present an FBT year for display, e.g. "2026-27" → "FBT 2026–27" (en dash). */
export function formatFbtYear(value: string): string {
  if (!isValidFbtYear(value)) return value
  return `FBT ${value.replace('-', '–')}`
}
