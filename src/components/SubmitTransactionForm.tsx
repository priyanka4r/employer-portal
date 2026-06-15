import { useState } from 'react'
import type { CardTransaction, CreateCardTransactionRequest, FbtCategory } from '../api/types'
import { CapExceededError, ServiceUnavailableError, ValidationError } from '../api/errors'
import { formatAud } from '../format/money'

interface SubmitTransactionFormProps {
  defaultEmployeeId: string
  defaultFbtYear: string
  onSubmit: (body: CreateCardTransactionRequest) => Promise<CardTransaction>
  onSubmitted?: () => void
}

type Outcome =
  | { kind: 'none' }
  | { kind: 'success'; txn: CardTransaction }
  | { kind: 'cap'; error: CapExceededError }
  | { kind: 'unavailable'; message: string }
  | { kind: 'error'; message: string }

export function SubmitTransactionForm({
  defaultEmployeeId,
  defaultFbtYear,
  onSubmit,
  onSubmitted,
}: SubmitTransactionFormProps) {
  const [employeeId, setEmployeeId] = useState(defaultEmployeeId)
  const [cardId, setCardId] = useState('card_BB2024_EMP001')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<FbtCategory>('everyday_living')
  const [fbtYear, setFbtYear] = useState(defaultFbtYear)
  const [submitting, setSubmitting] = useState(false)
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'none' })

  const validate = (): string | null => {
    if (!employeeId.trim()) return 'Employee is required.'
    if (!cardId.trim()) return 'Card is required.'
    const amt = Number(amount)
    if (!amount.trim() || Number.isNaN(amt) || amt <= 0) return 'Amount must be greater than zero.'
    if (!fbtYear.trim()) return 'FBT year is required.'
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = validate()
    if (v) {
      setFieldError(v)
      setOutcome({ kind: 'none' })
      return
    }
    setFieldError(null)
    setSubmitting(true)
    try {
      const txn = await onSubmit({
        employee_id: employeeId.trim(),
        card_id: cardId.trim(),
        amount: Number(amount),
        currency: 'AUD',
        category,
        transaction_date: new Date().toISOString(),
        fbt_year: fbtYear.trim(),
      })
      setOutcome({ kind: 'success', txn })
      onSubmitted?.()
    } catch (err) {
      if (err instanceof CapExceededError) setOutcome({ kind: 'cap', error: err })
      else if (err instanceof ServiceUnavailableError) setOutcome({ kind: 'unavailable', message: err.message })
      else if (err instanceof ValidationError) setFieldError(err.message)
      else setOutcome({ kind: 'error', message: (err as Error).message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Submit packaging-card transaction" noValidate>
      <h3>Submit a transaction</h3>

      <div className="field">
        <label htmlFor="stx-employee">Employee</label>
        <input id="stx-employee" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="stx-card">Card</label>
        <input id="stx-card" value={cardId} onChange={(e) => setCardId(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="stx-amount">Amount (AUD)</label>
        <input
          id="stx-amount"
          type="number"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-describedby={fieldError ? 'stx-error' : undefined}
        />
      </div>
      <div className="field">
        <label htmlFor="stx-category">Category</label>
        <select
          id="stx-category"
          value={category}
          onChange={(e) => setCategory(e.target.value as FbtCategory)}
        >
          <option value="everyday_living">everyday_living</option>
          <option value="meal_entertainment">meal_entertainment</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="stx-year">FBT year</label>
        <input id="stx-year" value={fbtYear} onChange={(e) => setFbtYear(e.target.value)} />
      </div>

      {fieldError && (
        <p id="stx-error" className="msg-error" role="alert">
          {fieldError}
        </p>
      )}

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit transaction'}
      </button>

      {outcome.kind === 'success' && (
        <p className="msg-success" role="status" aria-live="polite">
          Approved {outcome.txn.transaction_id}. Cap used {formatAud(outcome.txn.running_cap_used)}, remaining{' '}
          {formatAud(outcome.txn.cap_remaining)}.
        </p>
      )}

      {outcome.kind === 'cap' && (
        <div className="msg-error" role="alert">
          Cap exceeded: limit {formatAud(outcome.error.details.cap_limit)}, used{' '}
          {formatAud(outcome.error.details.cap_used)}, remaining {formatAud(outcome.error.details.cap_remaining)}.
          Transaction {formatAud(outcome.error.details.transaction_amount)} exceeds by{' '}
          {formatAud(outcome.error.details.shortfall)} for {outcome.error.details.fbt_year}.
        </div>
      )}

      {outcome.kind === 'unavailable' && (
        <p className="msg-unavailable" role="alert">
          {outcome.message}
        </p>
      )}

      {outcome.kind === 'error' && (
        <p className="msg-error" role="alert">
          {outcome.message}
        </p>
      )}
    </form>
  )
}
