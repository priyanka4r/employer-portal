# Phase 1 Data Model: Employer Portal

View-model types mirror the shared OpenAPI contract schemas (no silent reshaping). They live in
`src/api/types.ts` and are consumed by pages/components.

## Contract-derived types (read)

### CardTransaction
`{ transaction_id, employee_id, card_id, amount, currency: 'AUD', category, merchant_name?, merchant_category_code?, status, transaction_date, fbt_year, running_cap_used, cap_remaining, reference? }`
- `category`: `'everyday_living' | 'meal_entertainment'`
- `status`: `'pending' | 'approved' | 'declined' | 'reversed'`

### CardTransactionList
`{ page, page_size, total_count, items: CardTransaction[] }`

### Entitlement
`{ employee_id, employer_id, full_name?, employer_name?, charity_type, packaging_status, card_id?, entitlements: EntitlementCategory[], fbt_year, commenced_date? }`
- `EntitlementCategory`: `{ category, cap_limit, enabled }`
- `packaging_status`: `'active' | 'suspended' | 'terminated' | 'pending_activation'`

### EntitlementList
`{ page, page_size, total_count, items: Entitlement[] }`

## Contract-derived types (write)

### CreateCardTransactionRequest
`{ employee_id, card_id, amount, currency: 'AUD', category, merchant_name?, merchant_category_code?, transaction_date, fbt_year, reference? }`

### EntitlementUpdateRequest (partial)
`{ packaging_status?, entitlements?: { category, enabled }[] }` — only changed fields are sent.

## Error shapes

- **FbtCapErrorDetails** (from `422`): `{ employee_id, category, cap_limit, cap_used, cap_remaining, transaction_amount, shortfall, fbt_year }`
- **ErrorResponse**: `{ error_code, message, field_errors?: { field, message }[] }`

## Client result/error model

- Reads return typed data or throw a typed error.
- Typed errors: `CapExceededError(details)`, `UnauthorizedError`, `NotFoundError`, `ValidationError(fieldErrors?)`, `ServiceUnavailableError`.

## View state (UI)

Each data area is one of:
| State | Trigger | UI |
|---|---|---|
| `loading` | request in flight | spinner / skeleton text |
| `empty` | success, no items | guidance ("No transactions yet") |
| `error` | typed error (not 503) | error message + retry; 401→not-authorised, 404→not-found |
| `unavailable` | `ServiceUnavailableError` (503/network) | distinct "cap authority unavailable — retry" |
| `success` | success with data | render data |

Mutations add a transient **confirmation** on success and preserve prior data on failure.

## Balance summary (derived)

`{ cap_limit (from entitlement category), cap_used (latest txn running_cap_used), cap_remaining (latest txn cap_remaining), fbt_year }` — presented per category; all figures originate from the service.

## Formatting

- Money: AUD via `Intl.NumberFormat('en-AU', { style:'currency', currency:'AUD' })`.
- FBT year: `YYYY-YY` (validated/normalised).
