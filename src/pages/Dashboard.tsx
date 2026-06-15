import { useCallback, useState } from 'react'
import { apiClient } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { StatePanel } from '../components/StatePanel'
import { TransactionsList } from '../components/TransactionsList'
import { BalanceSummary } from '../components/BalanceSummary'
import { EntitlementsPanel } from '../components/EntitlementsPanel'
import { SubmitTransactionForm } from '../components/SubmitTransactionForm'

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

  return (
    <div>
      <div className="card">
        <div className="field">
          <label htmlFor="dash-employee">Employee</label>
          <input
            id="dash-employee"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          />
        </div>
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
