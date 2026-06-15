import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { StatePanel } from '../components/StatePanel'
import { EditEntitlementsForm } from '../components/EditEntitlementsForm'

const DEFAULT_EMPLOYEE = 'EMP001'

export function EntitlementsAdmin() {
  const [employeeId, setEmployeeId] = useState(DEFAULT_EMPLOYEE)
  const entitlement = useAsync(
    useCallback(() => apiClient.getEntitlement(employeeId), [employeeId]),
  )

  return (
    <div>
      <div className="card">
        <div className="field">
          <label htmlFor="ent-employee">Employee</label>
          <input id="ent-employee" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} />
        </div>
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
