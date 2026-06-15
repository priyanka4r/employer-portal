import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TransactionsList } from './TransactionsList'
import { BalanceSummary } from './BalanceSummary'
import { EntitlementsPanel } from './EntitlementsPanel'
import { txn, entitlement } from '../test/fixtures'

describe('TransactionsList', () => {
  it('renders rows with AUD-formatted amounts', () => {
    render(<TransactionsList transactions={[txn(), txn({ transaction_id: 'txn_2', amount: 45.5 })]} />)
    expect(screen.getAllByText('$200.00').length).toBeGreaterThan(0)
    expect(screen.getByText('$45.50')).toBeTruthy()
  })
})

describe('BalanceSummary', () => {
  it('derives used/remaining from the latest transaction and shows the FBT year', () => {
    render(<BalanceSummary entitlement={entitlement()} transactions={[txn()]} />)
    expect(screen.getByText(/FBT 2026–27/)).toBeTruthy()
    expect(screen.getByText('$9,010.00')).toBeTruthy() // everyday limit
    expect(screen.getByText('$8,810.00')).toBeTruthy() // remaining from latest txn
  })
})

describe('EntitlementsPanel', () => {
  it('shows packaging status and per-category enablement', () => {
    render(<EntitlementsPanel entitlement={entitlement({ packaging_status: 'suspended' })} />)
    expect(screen.getByText('suspended')).toBeTruthy()
    expect(screen.getByText('meal_entertainment')).toBeTruthy()
  })
})
