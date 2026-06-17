import { useCallback } from 'react'
import { apiClient } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { employeeLabel } from '../format/employee'

interface EmployeePickerProps {
  employerId: string
  value: string
  onChange: (employeeId: string) => void
}

/**
 * Lets the admin pick an employee from the employer's roster
 * (GET /employee-entitlements?employer_id) while always keeping a manual
 * employee-id entry available. If the roster is empty or cannot be loaded, the
 * picker degrades to manual entry only — the page stays usable (FR-004/EC-002).
 * All data comes through the typed API client; no fetch here.
 */
export function EmployeePicker({ employerId, value, onChange }: EmployeePickerProps) {
  const roster = useAsync(
    useCallback(() => apiClient.listEntitlements(employerId), [employerId]),
  )

  const options =
    roster.status === 'success'
      ? (roster.data?.items ?? []).map((e) => ({ id: e.employee_id, label: employeeLabel(e) }))
      : []

  const hasList = options.length > 0
  const valueInList = options.some((o) => o.id === value)

  return (
    <div>
      {hasList && (
        <div className="field">
          <label htmlFor="employee-select">Employee</label>
          <select
            id="employee-select"
            value={valueInList ? value : ''}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="" disabled>
              Select an employee…
            </option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label} — {o.id}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="field">
        <label htmlFor="employee-manual">{hasList ? 'Or enter an employee ID' : 'Employee ID'}</label>
        <input
          id="employee-manual"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>

      {!hasList && roster.status !== 'loading' && (
        <p className="msg-error" role="status">
          Couldn't load the employee list. Enter an employee ID above.
        </p>
      )}
    </div>
  )
}
