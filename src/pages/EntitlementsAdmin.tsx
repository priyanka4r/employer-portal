import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import { apiConfig } from '../config/env'
import { useAsync } from '../hooks/useAsync'
import { StatePanel } from '../components/StatePanel'
import { EditEntitlementsForm } from '../components/EditEntitlementsForm'
import { EmployeePicker } from '../components/EmployeePicker'
import { employeeLabel, employerLabel } from '../format/employee'

const DEFAULT_EMPLOYEE = 'EMP001'

export function EntitlementsAdmin() {
  const [employeeId, setEmployeeId] = useState(DEFAULT_EMPLOYEE)
  const entitlement = useAsync(
    useCallback(() => apiClient.getEntitlement(employeeId), [employeeId]),
  )

  const profile = entitlement.data

  return (
    <div>
      <div className="card">
        {profile && (
          <div className="employee-header">
            <span className="name">{employeeLabel(profile)}</span>
            <span className="meta">
              {profile.employee_id} · {employerLabel(profile)}
            </span>
          </div>
        )}
        <EmployeePicker
          employerId={apiConfig.defaultEmployerId}
          value={employeeId}
          onChange={setEmployeeId}
        />
      </div>

      <section className="card" aria-label="Edit entitlements">
        {entitlement.data ? (
          // Once loaded, keep the form mounted across background refetches so its
          // confirmation/error persists.
          <EditEntitlementsForm
            entitlement={entitlement.data}
            onSave={(patch) => apiClient.updateEntitlement(employeeId, patch)}
            onSaved={entitlement.reload}
          />
        ) : (
          <StatePanel status={entitlement.status} error={entitlement.error} onRetry={entitlement.reload}>
            {null}
          </StatePanel>
        )}
      </section>
    </div>
  )
}
