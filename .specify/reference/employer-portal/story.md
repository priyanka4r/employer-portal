# Employer Portal — User Stories

**Service:** `employer-portal` (React + Vite + TypeScript SPA)
**Feature:** An employer/HR-facing portal that views and manages salary-packaging data by
calling the Beyond Bank Salary Packaging API, configurable to point at the **Prism mock** or
the **live packaging-card-api**.
**Format:** Given / When / Then (tech-agnostic)
**Related contract:** `openapi.yaml` (this folder) — `/card-transactions`,
`/card-transactions/{id}`, `/employee-entitlements`, `/employee-entitlements/{employee_id}`.

---

## Context

The employer portal is the visible proof of the platform's **parallel-team-unblocking**
promise: the UI is built against the **shared OpenAPI contract via the Prism mock from day 1**,
with no dependency on the backend being live. A single configurable base URL lets the same
portal point at the mock or at the live packaging-card-api (which enforces caps via the FBT
Rules Engine).

An HR/employer administrator uses the portal to:
- see an employee's **FBT cap balance** and **entitlements**,
- review and **submit packaging-card transactions** (seeing cap-exceeded refusals), and
- **adjust an employee's entitlements** (packaging status, enabled categories).

All cap/entitlement rules are enforced by the API; the portal is a viewer/editor, not an authority.

---

## Epic 1 — View employee packaging position (Dashboard)

### US-001 — View an employee's transactions
**As** an employer administrator,
**I want** to see an employee's packaging-card transactions for an FBT year,
**So that** I can review their packaging activity.

```
Given an employee id and (optionally) an FBT year
When I open the dashboard
Then the portal lists that employee's transactions (date, category, amount, status, running cap used, remaining)
  And shows a loading state while fetching
  And shows an empty state when there are none
  And shows a clear error state if the API call fails
```

### US-002 — View an employee's entitlements
**As** an employer administrator,
**I want** to see an employee's entitlement profile,
**So that** I know which categories they may package and their packaging status.

```
Given an employee id
When I open the dashboard
Then the portal shows the employee's packaging status and per-category entitlements (enabled/disabled, cap limit)
  And shows loading / empty / error states appropriately
```

### US-003 — Configurable data source (mock or live)
**As** a developer/demo presenter,
**I want** to point the portal at the Prism mock or the live card API via configuration,
**So that** the UI can be built and demoed before/independently of the live backend.

```
Given a configured base URL (mock or live) and bearer token
When the portal makes API calls
Then it targets the configured base URL
  And changing the configuration switches the data source without code changes
```

---

## Epic 2 — Submit a packaging-card transaction

### US-004 — Submit a transaction within cap
**As** an employer administrator,
**I want** to submit a packaging-card transaction,
**So that** an employee's eligible expense is recorded.

```
Given a valid transaction (employee, card, amount > 0, category, transaction date, FBT year)
When I submit it
Then the portal sends it to the API
  And on success shows a confirmation with the approved transaction and updated running cap used / remaining
  And the transaction list reflects the new transaction
```

### US-005 — Cap-exceeded submission is refused clearly
**As** an employer administrator,
**I want** a clear explanation when a transaction would breach the ATO cap,
**So that** I understand why it was refused.

```
Given a transaction whose amount would exceed the remaining cap
When I submit it
Then the portal shows a cap-exceeded message including cap limit, used, remaining, transaction amount, shortfall, and FBT year
  And no success confirmation is shown
```

### US-006 — Invalid input is prevented before submit
**As** an employer administrator,
**I want** the form to catch obvious mistakes,
**So that** I get immediate feedback.

```
Given a transaction form
When a required field is missing or amount is not greater than zero
Then the portal shows inline validation errors and does not submit
```

### US-007 — Cap authority unavailable is surfaced safely
**As** an employer administrator,
**I want** a clear message when the cap authority is unavailable,
**So that** I don't mistake a system outage for a refusal.

```
Given the API/engine is unreachable (e.g. returns 503 FBT_ENGINE_UNAVAILABLE)
When I submit a transaction
Then the portal shows a distinct "cap authority unavailable, try again" message (not a generic failure, not a success)
```

---

## Epic 3 — Manage entitlements

### US-008 — Update an employee's entitlements
**As** an employer administrator,
**I want** to change an employee's packaging status and enabled categories,
**So that** their packaging profile stays correct.

```
Given an employee's current entitlement profile
When I change the packaging status and/or toggle a category and save
Then the portal sends a partial update to the API
  And on success shows a confirmation and the refreshed entitlement profile
  And only the fields I changed are sent
```

### US-009 — Update failure is surfaced
**As** an employer administrator,
**I want** to see when an entitlement update fails,
**So that** I know the change did not take effect.

```
Given an entitlement update
When the API rejects it or is unreachable
Then the portal shows a clear error and the profile remains unchanged in the UI
```

---

## Acceptance Criteria Summary

| Story | Scenario | Expected outcome |
|---|---|---|
| US-001 | View transactions | List with loading/empty/error states |
| US-002 | View entitlements | Profile with loading/empty/error states |
| US-003 | Config toggle | Targets configured base URL; switchable |
| US-004 | Submit within cap | Success confirmation; list updates |
| US-005 | Submit over cap | Cap-exceeded detail shown; no success |
| US-006 | Invalid input | Inline validation; no submit |
| US-007 | Authority unavailable | Distinct unavailable message |
| US-008 | Update entitlements | Partial update; refreshed profile |
| US-009 | Update failure | Clear error; UI unchanged |

---

## Technical notes (for planning)

- React 18 + Vite + TypeScript (strict); Vitest + React Testing Library; ESLint.
- Single typed API client; one configurable base URL + bearer token (Vite env). No direct `fetch` in components.
- Endpoint/schema map: `GET /card-transactions` → `CardTransactionList`; `POST /card-transactions` → `CardTransaction` (or `422 FbtCapError`); `GET /employee-entitlements/{id}` → `Entitlement`; `PATCH /employee-entitlements/{id}` → `Entitlement`; `GET /employee-entitlements` → `EntitlementList`.
- Errors to handle: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `422 FBT_CAP_EXCEEDED` (with `details`), `503 FBT_ENGINE_UNAVAILABLE`.
- AUD currency + `YYYY-YY` FBT-year formatting; WCAG 2.1 AA; loading/empty/error/success states everywhere.
- Tests stub `fetch`/the client; never hit a live API.

## Out of Scope

- Authentication/login flow (a configured token is assumed).
- Changes to the API, engine, or contract.
- Reversing/refunding transactions; multi-employer admin; i18n beyond en-AU.
