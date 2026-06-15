# Reference Context: Employer Portal — Salary Packaging Admin UI

**Reference Folder**: `employer-portal`
**Purpose**: Supplementary design and technical context for planning and task generation

## Referenced Files

- `.specify/reference/employer-portal/openapi.yaml` — the shared Salary Packaging OpenAPI 3.1 contract (authoritative).
- `.specify/reference/employer-portal/story.md` — US-001..US-009 across 3 epics (dashboard, submit transaction, manage entitlements).

## Business-Relevant Signals

- Personas: employer/HR administrator.
- Three capability areas: view (balance/entitlements/transactions), submit transaction (approval + cap-exceeded), edit entitlements (PATCH partial).
- Every async view has loading/empty/error/success states; cap-authority-unavailable is distinct.
- Service is single source of truth for caps/balances/entitlements; portal never computes them.

## Design & Interaction Signals

- View inventory: Dashboard (balance summary + entitlements panel + transactions list), Submit-Transaction form, Edit-Entitlements form.
- States to design for each data area: loading, empty, error, populated/success.
- Confirmations on submit/save; cap-exceeded shows limit/used/remaining/amount/shortfall/fbt_year.
- AUD currency formatting; FBT year `YYYY-YY`.
- Navigation: simple top-level (Dashboard / Entitlements).

## Visual System / Style Tokens

- From the constitution (`user-interface.md`), to apply verbatim:
  - Colour tokens: `--color-primary: #00529b`, `--color-success: #2e7d32`, `--color-error: #c62828`.
  - Spacing scale (4px base): `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px` (plus 24/32 in the scale).
  - Radius: `--radius: 8px`.
  - Typography: system font stack; modular scale 12/14/16/20/24.
  - Breakpoints: ~640px and ~1024px; mobile-first; usable down to 360px.
  - Touch targets ≥ 44×44px; text contrast ≥ 4.5:1; WCAG 2.1 AA.

## Terminal Behavior & Scope Guards

- Out of scope: login/auth flow (configured token assumed); changes to the API/engine/contract; reversals/refunds; bulk ops; reporting; i18n beyond en-AU.
- Prohibited: re-implementing/storing cap rules locally; presenting a refused/failed transaction as approved; failing silently.

## Technical Observations

- Stack: React 18 + Vite + TypeScript (strict); Vitest + React Testing Library; ESLint.
- Single typed API client; one configurable base URL + bearer token via Vite env (`VITE_API_BASE_URL`, `VITE_API_TOKEN`). No direct `fetch` in components.
- Endpoint → schema map (from `openapi.yaml`):
  - `GET /card-transactions?employee_id=&fbt_year=` → `CardTransactionList` (`{ page, page_size, total_count, items: CardTransaction[] }`)
  - `POST /card-transactions` → `201 CardTransaction` | `422 FbtCapError` (`details`: cap_limit, cap_used, cap_remaining, transaction_amount, shortfall, fbt_year)
  - `GET /employee-entitlements?employer_id=` → `EntitlementList`
  - `GET /employee-entitlements/{employee_id}` → `Entitlement`
  - `PATCH /employee-entitlements/{employee_id}` → `Entitlement` (partial: `packaging_status`, `entitlements[]`)
  - FBT balance figures appear on transactions (`running_cap_used`, `cap_remaining`); a dedicated balance read is also available in the contract if needed.
- Error/status mapping to UI: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` → not-authorised, `404 NOT_FOUND` → not-found, `422 FBT_CAP_EXCEEDED` → cap-exceeded detail, `503 FBT_ENGINE_UNAVAILABLE` → distinct unavailable message, network/5xx → unavailable/error.
- Auth header: `Authorization: Bearer <token>` from config on every request.

## Validation & Testing Signals

- Vitest + React Testing Library; mock `global.fetch` / the API client (never hit a live service).
- Cover per AC: list states, entitlement states, submit success, cap-exceeded (422 detail), form validation, unavailable (503), entitlement update success + failure, config-driven base URL.
- Currency/FBT-year formatting helpers should be unit-tested.

## Implementation-Sensitive Assumptions

- Types mirror contract schema names (`CardTransaction`, `Entitlement`, …) — no silent reshaping.
- Refetch after a successful submit/patch to reflect authoritative state.
- Demo seed ids likely available from the mock/live fixtures (e.g. `EMP001`, employer `ORG_88421`); confirm against the chosen data source at runtime.

## Open Questions

- Which employee/employer ids to default the dashboard to for the demo? (Use a configurable/default that exists in mock + live fixtures; confirm during planning.)
- Does the demo need the dedicated `GET /fbt-balance` read, or are the per-transaction `running_cap_used`/`cap_remaining` sufficient for the balance summary? (Default: derive from latest transaction + entitlement cap; revisit in plan.)
