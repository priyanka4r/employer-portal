import type { CardTransaction, Entitlement } from '../api/types'

export const txn = (overrides: Partial<CardTransaction> = {}): CardTransaction => ({
  transaction_id: 'txn_1',
  employee_id: 'EMP001',
  card_id: 'card_BB2024_EMP001',
  amount: 200,
  currency: 'AUD',
  category: 'everyday_living',
  status: 'approved',
  transaction_date: '2026-09-15T10:30:00.000Z',
  fbt_year: '2026-27',
  running_cap_used: 200,
  cap_remaining: 8810,
  ...overrides,
})

export const entitlement = (overrides: Partial<Entitlement> = {}): Entitlement => ({
  employee_id: 'EMP001',
  employer_id: 'ORG_88421',
  full_name: 'Jordan Example',
  employer_name: 'Example PBI',
  charity_type: 'PBI',
  packaging_status: 'active',
  card_id: 'card_BB2024_EMP001',
  fbt_year: '2026-27',
  entitlements: [
    { category: 'everyday_living', cap_limit: 9010, enabled: true },
    { category: 'meal_entertainment', cap_limit: 2650, enabled: true },
  ],
  ...overrides,
})
