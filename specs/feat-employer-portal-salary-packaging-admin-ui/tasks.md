# Tasks: Employer Portal — Salary Packaging Admin UI

**Input**: Design documents from `specs/feat-employer-portal-salary-packaging-admin-ui/`
**Prerequisites**: plan.md, research.md, data-model.md, contracts/api-client-contract.md, quickstart.md, reference-context.md
**Branch**: `feature/employer-portal`

## Format: `[ID] [P?] [Source Tags] Description`

- **[P]** = independent file, may run in parallel.
- Paths repo-relative to `employer-portal/`.

---

## Phase A — Setup & Prerequisites

- [x] T001 [FR-010] Add `src/config/env.ts` reading `import.meta.env.VITE_API_BASE_URL` and `VITE_API_TOKEN` (typed, with local defaults); add `.env.example` documenting both (mock vs live card API). Token never logged.
- [x] T002 [P] [FR-008] Add `src/styles/tokens.css` with the constitution design tokens verbatim: `--color-primary:#00529b`, `--color-success:#2e7d32`, `--color-error:#c62828`; spacing `--space-2:8px`,`--space-3:12px`,`--space-4:16px` (+`--space-6:24px`,`--space-8:32px`); `--radius:8px`; type scale 12/14/16/20/24; import it in the app entry.
- [x] T003 Add Vitest + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` dev deps; add `vitest.config.ts` (jsdom env, `src/test/setup.ts`) and `src/test/setup.ts` (jest-dom); add `"test": "vitest run"` + `"test:watch": "vitest"` scripts.

## Phase B — API client + types + formatting

- [x] T004 [FR-001..FR-007] Create `src/api/types.ts` mirroring contract schemas: `CardTransaction`, `CardTransactionList`, `Entitlement`, `EntitlementCategory`, `EntitlementList`, `CreateCardTransactionRequest`, `EntitlementUpdateRequest`, `FbtCapErrorDetails`, `ErrorResponse`.
- [x] T005 [FR-001..FR-007][FR-009][EC-002][EC-003] Create `src/api/errors.ts` (typed errors: `CapExceededError(details)`, `UnauthorizedError`, `NotFoundError`, `ValidationError(fieldErrors?)`, `ServiceUnavailableError`) and `src/api/client.ts`: `listTransactions`, `createTransaction`, `getEntitlement`, `listEntitlements`, `updateEntitlement`; attach `Authorization: Bearer <token>`; map status → result/error per `contracts/api-client-contract.md` (`422`→CapExceeded(details); `401`→Unauthorized; `404`→NotFound; `400`→Validation; `423`/`5xx`/network→ServiceUnavailable).
- [x] T006 [P] [AC-004][AC-006][EC-002][EC-003][FR-009] Unit test `src/api/client.test.ts` (stub `global.fetch`): each status maps to the correct typed result/error, incl. `422` carrying `details` and `503`/network → `ServiceUnavailableError`.
- [x] T007 [P] [FR-011] Create `src/format/money.ts` (AUD via `Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'})`) and `src/format/fbtYear.ts` (`YYYY-YY` validate/normalise), with `*.test.ts` for each.

## Phase C — State + presentational components

- [x] T008 [FR-008][EC-001] Create `src/components/StatePanel.tsx`: renders `loading | empty | error | unavailable | success`; `unavailable` shows the distinct "cap authority unavailable — please retry" copy; error variant maps not-authorised/not-found. Add `StatePanel.test.tsx`.
- [x] T009 [AC-001][AC-003][EC-001][FR-001][FR-011] Create `src/components/TransactionsList.tsx` (date, category, amount in AUD, status, running_cap_used, cap_remaining; empty state) + `BalanceSummary.tsx` (derived per-category limit/used/remaining, FBT year `YYYY-YY`). Test list + empty.
- [x] T010 [AC-002][FR-002] Create `src/components/EntitlementsPanel.tsx` (packaging status + per-category enabled/cap_limit) with states. Test.

## Phase D — Forms (submit + edit)

- [x] T011 [AC-003][AC-004][AC-005][EC-004][FR-004][FR-005][FR-006] Create `src/components/SubmitTransactionForm.tsx`: validate required fields + amount > 0 before submit (inline errors, no submit on invalid); on success show confirmation; on `CapExceededError` show limit/used/remaining/amount/shortfall/fbt_year and no success; labels + `aria-describedby` errors. Test all branches (engine/API stubbed).
- [x] T012 [AC-006][FR-009] In the submit flow, render the distinct unavailable message on `ServiceUnavailableError` (separate from validation/cap errors). Test.
- [x] T013 [AC-007][AC-008][FR-007] Create `src/components/EditEntitlementsForm.tsx`: edit packaging status + toggle categories; submit **only changed fields**; on success confirmation + refreshed profile; on error keep displayed profile unchanged. Test changed-fields-only + success + failure.

## Phase E — Pages + shell wiring

- [x] T014 [AC-001][AC-002][AC-009][FR-001..FR-003][FR-010] Create `src/pages/Dashboard.tsx`: employee/employer id inputs (default `EMP001` / `ORG_88421`), loads transactions + entitlements + balance via the client, composes StatePanel/TransactionsList/BalanceSummary/EntitlementsPanel; refetch after submit. Wire `SubmitTransactionForm`.
- [x] T015 [AC-007][AC-008][FR-007] Create `src/pages/EntitlementsAdmin.tsx` composing `EditEntitlementsForm`; refetch profile after save.
- [x] T016 [FR-008][FR-010] Replace `src/App.tsx` with the portal shell (simple Dashboard ↔ Entitlements nav, tokens applied) and clean `src/main.tsx`/`index.css`; remove the default Vite demo markup/assets.

## Phase F — Integration tests + polish

- [x] T017 [AC-001..AC-009][EC-001..EC-004] Add `src/pages/Dashboard.test.tsx` + `src/pages/EntitlementsAdmin.test.tsx` (RTL, `global.fetch` stubbed): within-cap submit success + list refresh; cap-exceeded detail; invalid-form no submit; unavailable (503) distinct; entitlement update success + failure; empty + not-found + not-authorised states.
- [x] T018 [P] [FR-012] Replace `README.md` with portal docs: config (`VITE_API_BASE_URL`/`VITE_API_TOKEN`, mock vs live), scripts, and a note that the portal holds no cap rules (the service is the authority). Add a grep-style check that no `9010`/`2650` cap constants exist in `src/`.
- [x] T019 [AC-001..AC-009] Run `npm install && npm run build && npm run lint && npm test`; confirm type-check, lint, and all suites green (≥70% coverage per testing.md). Manually walk `quickstart.md` against the Prism mock.

---

## Dependencies

- T001–T003 (setup) before everything.
- T004 before T005; T005 before T006 and all components/pages.
- T007 (format) before components that display money/year (T009).
- T008 (StatePanel) before T009/T010 and pages.
- T011–T013 (forms) before/with pages T014–T015.
- T014–T016 (pages/shell) before integration tests T017.
- Everything before T018, T019.

## Parallel Execution Examples

```
# Independent setup/lib files:
T002  tokens.css
T007  format/money + fbtYear (+ tests)
# After the client exists (T005):
T006  api/client.test.ts        # independent of components
```

## Coverage Audit

| Item | Covered by |
|---|---|
| AC-001 | T009, T014, T017 |
| AC-002 | T010, T014, T017 |
| AC-003 | T011, T014, T017 |
| AC-004 | T006, T011, T017 |
| AC-005 | T011, T017 |
| AC-006 | T006, T012, T017 |
| AC-007 | T013, T015, T017 |
| AC-008 | T013, T015, T017 |
| AC-009 | T001, T014, T017 |
| FR-001 | T009, T014 |
| FR-002 | T010, T014 |
| FR-003 | T009, T014 |
| FR-004 | T011, T014 |
| FR-005 | T011 |
| FR-006 | T011 |
| FR-007 | T013, T015 |
| FR-008 | T002, T008, T016 |
| FR-009 | T005, T012, T017 |
| FR-010 | T001, T014, T016 |
| FR-011 | T007, T009 |
| FR-012 | T018 (no local cap rules) |
| EC-001 | T008, T009, T017 |
| EC-002 | T005, T017 |
| EC-003 | T005, T017 |
| EC-004 | T011, T017 |

No uncovered AC / FR / EC items.
