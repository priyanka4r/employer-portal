/**
 * Display helpers for employee/employer names. The contract marks `full_name`
 * and `employer_name` as optional, so these always fall back to the identifier
 * and never return a blank string (spec FR-002/BR-003).
 */

export function employeeLabel(e: { employee_id: string; full_name?: string }): string {
  const name = e.full_name?.trim()
  return name ? name : e.employee_id
}

export function employerLabel(e: { employer_id: string; employer_name?: string }): string {
  const name = e.employer_name?.trim()
  return name ? name : e.employer_id
}
