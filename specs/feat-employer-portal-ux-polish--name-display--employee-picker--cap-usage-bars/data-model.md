# Data Model: Employer Portal UX Polish

No new wire/contract types. The feature derives small **view models** from existing contract types (`Entitlement`, `EntitlementCategory`, `CardTransaction`). Contract types are authoritative; these shapes are local presentation helpers only.

## Source contract types (existing, unchanged)

- `Entitlement` — includes optional `full_name`, optional `employer_name`, `employee_id`, `employer_id`, `entitlements: EntitlementCategory[]`, `fbt_year`.
- `EntitlementCategory` — `category`, `cap_limit`, `enabled`.
- `EntitlementList` — `items: Entitlement[]` (picker source).
- `CardTransaction` — `category`, `running_cap_used`, `cap_remaining`, `transaction_date` (latest-per-category used/remaining).

## View models (new, local)

### EmployeeOption
Represents one selectable employee in the picker.

| Field | Type | Source | Notes |
| --- | --- | --- | --- |
| `id` | `string` | `Entitlement.employee_id` | Value submitted on selection |
| `label` | `string` | `employeeLabel(entitlement)` | `full_name` or fallback to `employee_id` (FR-002) |

Derivation: `listEntitlements(employerId).items.map(e => ({ id: e.employee_id, label: employeeLabel(e) }))`.

### CapUsageState
Per-category presentation state for the progress bar.

| Field | Type | Derivation | Notes |
| --- | --- | --- | --- |
| `used` | `number` | latest transaction `running_cap_used` for the category, else `0` | from `BalanceSummary`'s existing logic |
| `capLimit` | `number` | `EntitlementCategory.cap_limit` | |
| `pct` | `number` | `capLimit > 0 ? used / capLimit : 1` | unclamped ratio |
| `widthPct` | `number` | `min(pct, 1) * 100` | clamped for display (EC-003) |
| `state` | `'within' \| 'near' \| 'reached'` | `capUsageState(used, capLimit)` | display cue only (BR-001) |

### State transitions (presentation only)
```
pct < 0.80                  → 'within'   (bar: --color-primary)
0.80 <= pct < 1.00          → 'near'     (bar: --color-warning, label "near cap")
pct >= 1.00 (incl. limit<=0)→ 'reached'  (bar: --color-error,   label "cap reached")
```
These are visual thresholds, **not** cap enforcement; they never change whether a transaction is allowed (BR-001/BR-002).

## Validation rules (display)

- `widthPct` is always within `[0, 100]` (no overflow — FR-008/AC-007/EC-003).
- `capLimit <= 0` ⇒ `state = 'reached'`, `widthPct = 100`, no division performed (EC-001).
- `used` defaults to `0` when no transaction exists for the category (EC-001): `state = 'within'`, `remaining = capLimit`.
- `employeeLabel` / `employerLabel` return a non-empty string always (name when present and non-blank, else the id) — never blank (FR-002/BR-003).

## Helpers

- `src/display/capThresholds.ts`: `NEAR_CAP_RATIO`, `CAP_REACHED_RATIO`, `capUsageState(used, limit)`.
- `src/format/employee.ts`: `employeeLabel({ employee_id, full_name })`, `employerLabel({ employer_id, employer_name })`.
