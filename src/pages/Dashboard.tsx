import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import { apiConfig } from '../config/env'
import { useAsync } from '../hooks/useAsync'
import { StatePanel } from '../components/StatePanel'
import { TransactionsList } from '../components/TransactionsList'
import { BalanceSummary } from '../components/BalanceSummary'
import { EntitlementsPanel } from '../components/EntitlementsPanel'
import { SubmitTransactionForm } from '../components/SubmitTransactionForm'
import { EmployeePicker } from '../components/EmployeePicker'
import { employeeLabel, employerLabel } from '../format/employee'

const DEFAULT_EMPLOYEE = 'EMP001'
const DEFAULT_FBT_YEAR = '2026-27'

export function Dashboard() {
  const [employeeId, setEmployeeId] = useState(DEFAULT_EMPLOYEE)

  const transactions = useAsync(
    useCallback(() => apiClient.listTransactions(employeeId), [employeeId]),
  )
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

      <div className="grid">
        <section className="card" aria-label="Cap balance">
          <StatePanel status={entitlement.status} error={entitlement.error} onRetry={entitlement.reload}>
            {entitlement.data && (
              <BalanceSummary entitlement={entitlement.data} transactions={transactions.data?.items ?? []} />
            )}
          </StatePanel>
        </section>

        <section className="card" aria-label="Entitlements">
          <StatePanel status={entitlement.status} error={entitlement.error} onRetry={entitlement.reload}>
            {entitlement.data && <EntitlementsPanel entitlement={entitlement.data} />}
          </StatePanel>
        </section>
      </div>

      <section className="card" aria-label="Transactions">
        <h3>Transactions</h3>
        <StatePanel
          status={transactions.status}
          error={transactions.error}
          isEmpty={(transactions.data?.items.length ?? 0) === 0}
          emptyLabel="No transactions yet. Submit one below."
          onRetry={transactions.reload}
        >
          {transactions.data && <TransactionsList transactions={transactions.data.items} />}
        </StatePanel>
      </section>

      <section className="card">
        <SubmitTransactionForm
          defaultEmployeeId={employeeId}
          defaultFbtYear={DEFAULT_FBT_YEAR}
          onSubmit={(body) => apiClient.createTransaction(body)}
          onSubmitted={transactions.reload}
        />
      </section>
    </div>
  )
}
