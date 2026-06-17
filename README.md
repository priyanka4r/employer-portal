# Beyond Bank — Salary Packaging Employer Portal

An employer/HR-facing single-page app to view and manage salary packaging for an employee:
FBT cap balance, entitlements, and packaging-card transactions; submit a card transaction
(with cap-exceeded handling); and edit entitlements. It reads/writes the **Beyond Bank Salary
Packaging API** and is configurable to point at the **Prism mock** or the **live
packaging-card-api** — demonstrating that the UI builds against the shared contract from day 1.

## Stack

- React 19 + Vite + TypeScript (strict)
- Vitest + React Testing Library (jsdom)
- ESLint

## Getting started

```bash
npm install
cp .env.example .env     # choose your data source (see below)
npm run dev              # Vite dev server (default http://localhost:5173)
```

### Configuration (data source)

The portal holds **no** FBT cap rules or balances — the salary packaging service is the single
source of truth. Point the portal at either backend via env (no code change):

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:4010` | Prism mock (`bb-salary-packaging-specs`: `npm run mock`) **or** the live `packaging-card-api` |
| `VITE_API_TOKEN` | `local-dev-token` | Bearer token sent with every request (local accepts any non-empty token) |
| `VITE_DEFAULT_EMPLOYER_ID` | `ORG_88421` | Employer whose roster populates the employee picker — not a cap rule, only which employer's employees are listed |

## Features

- **Dashboard** — cap balance, entitlements, and transactions, each with explicit
  loading / empty / error / success states.
- **Employee picker & name display** — choose an employee from the employer's roster (with a
  manual employee-ID fallback when the list is empty/unavailable); the employee and employer
  **names** are shown, falling back to the identifier when a name is absent.
- **Cap-usage bars** — each category shows a progress bar that turns **near-cap** (≥80%) then
  **cap-reached** (≥100%), conveyed by colour **and** an accessible label. These thresholds are
  display cues only — the service remains the cap authority (no cap rules live in the portal).
- **Submit transaction** — validates input (amount > 0, required fields); shows the approved
  result, or a **cap-exceeded** message with limit / used / remaining / amount / shortfall / FBT year.
- **Edit entitlements** — change packaging status and toggle categories; sends only changed fields.
- **Cap authority unavailable** is surfaced **distinctly** from ordinary errors (never shown as success).
- Amounts in **AUD**; FBT year shown as `YYYY-YY`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check (`tsc -b`) and bundle (`vite build`) |
| `npm run lint` | ESLint |
| `npm test` | Run the Vitest suite (jsdom; the API is stubbed via `fetch`) |
| `npm run preview` | Preview the production build |

## Testing

```bash
npm test
```

Unit + component + page-integration tests. The Salary Packaging API is **stubbed**
(`global.fetch`), so tests never hit a live service. Coverage stays above the constitution's
70% target.

## Architecture

```
src/
├── config/env.ts            # base URL + token (Vite env) — switchable mock/live
├── api/                     # typed client + contract-derived types + typed errors
├── hooks/useAsync.ts        # loading/error/unavailable/success state
├── components/              # StatePanel, TransactionsList, BalanceSummary, EntitlementsPanel, forms
├── pages/                   # Dashboard, EntitlementsAdmin
├── format/                  # AUD + FBT-year helpers
└── styles/tokens.css        # design tokens
```

Components never call `fetch` directly — all network access goes through `src/api/client.ts`,
which maps HTTP status to typed outcomes (`422` cap-exceeded, `503` unavailable, `401`/`404`/`400`).

The SDD artifacts (constitution, spec, plan, tasks) live in `.specify/` and
`specs/feat-employer-portal-salary-packaging-admin-ui/`.
