import type { CardTransaction, Entitlement } from '../api/types'
import { formatAud } from '../format/money'
import { formatFbtYear } from '../format/fbtYear'
import { CapUsageBar } from './CapUsageBar'

interface BalanceSummaryProps {
  entitlement: Entitlement
  transactions: CardTransaction[]
}

/**
 * Per-category cap balance, derived from the entitlement cap limit and the latest
 * transaction's authoritative running figures. All values originate from the service.
 */
export function BalanceSummary({ entitlement, transactions }: BalanceSummaryProps) {
  const latestByCategory = new Map<string, CardTransaction>()
  for (const t of transactions) {
    const existing = latestByCategory.get(t.category)
    if (!existing || t.transaction_date > existing.transaction_date) {
      latestByCategory.set(t.category, t)
    }
  }

  return (
    <div>
      <h3>Cap balance — {formatFbtYear(entitlement.fbt_year)}</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Category</th>
            <th scope="col">Limit</th>
            <th scope="col">Used</th>
            <th scope="col">Remaining</th>
            <th scope="col">Usage</th>
          </tr>
        </thead>
        <tbody>
          {entitlement.entitlements.map((cat) => {
            const latest = latestByCategory.get(cat.category)
            const used = latest?.running_cap_used ?? 0
            const remaining = latest?.cap_remaining ?? cat.cap_limit
            return (
              <tr key={cat.category}>
                <td>{cat.category}</td>
                <td>{formatAud(cat.cap_limit)}</td>
                <td>{formatAud(used)}</td>
                <td>{formatAud(remaining)}</td>
                <td>
                  <CapUsageBar category={cat.category} used={used} capLimit={cat.cap_limit} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
