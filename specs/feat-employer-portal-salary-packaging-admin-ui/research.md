# Phase 0 Research: Employer Portal

## Decision 1 — Configurable data source

- **Decision**: Read `VITE_API_BASE_URL` and `VITE_API_TOKEN` from `import.meta.env` in `src/config/env.ts`, with safe local defaults (`http://localhost:4010` for the live card API; the Prism mock typically `http://localhost:4010` too — documented in `.env.example`). The API client uses this config; switching `.env` switches the source with no code change (FR-010, AC-009).
- **Rationale**: Demonstrates pain-point #1 (UI built against the mock from day 1) and supports the live service via the same build.
- **Alternatives**: Hardcoded URL (rejected — fails AC-009); runtime UI switch (over-scoped for the demo, could be added later).

## Decision 2 — Typed API client with status→outcome mapping

- **Decision**: One `src/api/client.ts` exposing `listTransactions`, `createTransaction`, `getEntitlement`, `listEntitlements`, `updateEntitlement`. It attaches `Authorization: Bearer <token>`, parses JSON, and maps HTTP status to typed outcomes/errors:
  - `2xx` → typed data
  - `422` → `CapExceededError` carrying `details` (cap_limit, cap_used, cap_remaining, transaction_amount, shortfall, fbt_year)
  - `401` → `UnauthorizedError`; `404` → `NotFoundError`; `400` → `ValidationError`
  - `503` / network / timeout → `ServiceUnavailableError` (the distinct "cap authority unavailable" state)
- **Rationale**: Components stay declarative; each UI state maps to a typed result (FR-008/FR-009). No `fetch` in components (architecture constitution).

## Decision 3 — View states

- **Decision**: A `StatePanel` convention renders one of `loading | empty | error | success`; every data area uses it. Mutations (submit/patch) additionally surface success confirmation and, on failure, keep prior data unchanged (AC-008).
- **Rationale**: FR-008 requires four explicit states everywhere; centralising avoids ad-hoc handling.

## Decision 4 — Refetch after mutation

- **Decision**: After a successful `createTransaction` or `updateEntitlement`, refetch the affected view so displayed figures reflect the service's authoritative state.
- **Rationale**: The service is the source of truth (BR-001); avoids optimistic drift.

## Decision 5 — Formatting

- **Decision**: `format/money.ts` uses `Intl.NumberFormat('en-AU', { style:'currency', currency:'AUD' })`; `format/fbtYear.ts` validates/normalises `YYYY-YY`. Both unit-tested (FR-011).
- **Rationale**: Consistent AUD + FBT-year presentation; pure functions are easy to test.

## Decision 6 — Testing setup

- **Decision**: Add Vitest + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` (dev deps), a `vitest.config.ts` (jsdom env, setup file), and `test`/`test:run` scripts. Tests stub `global.fetch`/the client; never hit a live API.
- **Rationale**: The constitution mandates Vitest + RTL with mocked network; the scaffold has no runner yet (setup task).

## Decision 7 — Design tokens (applied verbatim from the constitution)

- **Decision**: `src/styles/tokens.css` defines `--color-primary: #00529b`, `--color-success: #2e7d32`, `--color-error: #c62828`; spacing `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px` (+24/32); `--radius: 8px`; type scale 12/14/16/20/24; breakpoints ~640px and ~1024px; touch targets ≥44×44px; text contrast ≥4.5:1; WCAG 2.1 AA.
- **Rationale**: These are named obligations from `user-interface.md` and must be preserved exactly.

## Decision 8 — Navigation

- **Decision**: Start with simple in-app view switching (Dashboard ↔ Entitlements admin) via local state; defer a router library unless navigation grows.
- **Rationale**: Minimal-change; keeps the demo lean (architecture constitution).

## Open Questions — resolved

- *Default demo ids*: default the dashboard to employee `EMP001` and employer `ORG_88421` (present in mock + card-API fixtures), overridable via an input field.
- *Balance source*: derive the balance summary from the latest transaction's `running_cap_used`/`cap_remaining` plus the entitlement cap limit; the dedicated `GET /fbt-balance` read is optional and out of demo scope.
