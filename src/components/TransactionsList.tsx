import type { CardTransaction } from '../api/types'
import { formatAud } from '../format/money'

interface TransactionsListProps {
  transactions: CardTransaction[]
}

/** A table of an employee's packaging-card transactions. */
export function TransactionsList({ transactions }: TransactionsListProps) {
  return (
    <table>
      <caption className="msg-error" hidden>
        Packaging card transactions
      </caption>
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Category</th>
          <th scope="col">Amount</th>
          <th scope="col">Status</th>
          <th scope="col">Cap used</th>
          <th scope="col">Remaining</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((t) => (
          <tr key={t.transaction_id}>
            <td>{t.transaction_date.slice(0, 10)}</td>
            <td>{t.category}</td>
            <td>{formatAud(t.amount)}</td>
            <td>{t.status}</td>
            <td>{formatAud(t.running_cap_used)}</td>
            <td>{formatAud(t.cap_remaining)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
