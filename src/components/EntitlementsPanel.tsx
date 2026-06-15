import type { Entitlement } from '../api/types'
import { formatAud } from '../format/money'

interface EntitlementsPanelProps {
  entitlement: Entitlement
}

/** Read-only view of an employee's packaging status and per-category entitlements. */
export function EntitlementsPanel({ entitlement }: EntitlementsPanelProps) {
  return (
    <div>
      <h3>Entitlements</h3>
      <p>
        Packaging status: <strong>{entitlement.packaging_status}</strong>
        {entitlement.charity_type ? ` · ${entitlement.charity_type}` : ''}
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Enabled</th>
            <th scope="col">Cap limit</th>
          </tr>
        </thead>
        <tbody>
          {entitlement.entitlements.map((cat) => (
            <tr key={cat.category}>
              <td>{cat.category}</td>
              <td>{cat.enabled ? 'Yes' : 'No'}</td>
              <td>{formatAud(cat.cap_limit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
