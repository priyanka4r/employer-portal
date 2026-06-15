# Implementation Plan: Employer Portal — Salary Packaging Admin UI

**Branch**: `feature/employer-portal` | **Date**: 2026-06-15 | **Spec**: [spec.md](./spec.md)
**Input**: spec.md + reference-context.md

## Summary

- **User-visible outcomes**: An employer admin views an employee's balance, entitlements, and transactions; submits a card transaction (approval + cap-exceeded detail); edits entitlements (partial save). Every async view shows loading/empty/error/success; "cap authority unavailable" is distinct. Data source (mock or live) is configurable.
- **Implementation constraints**: React 18/19 + Vite + TypeScript (strict); single typed API client (no `fetch` in components); base URL + token from Vite env; Vitest + React Testing Library (to be added); constitution `user-interface` tokens applied verbatim.
- **Prohibited behaviors**: No local cap rules/balances; never show refused/failed as approved; no silent failure.

## Minimal Change Hypothesis

Build on the Vite scaffold. Add a thin layer: `config/` (env), `api/` (typed client + contract-derived types + status→result mapping), small presentational `components/`, three `pages/` (Dashboard, SubmitTransaction, EditEntitlements), and `format` helpers (AUD, FBT year). Add Vitest + RTL + jsdom and a `test` script. No backend, no router library required (simple view state); add a router only if needed.

## Technical Context

**Runtime / Language Context**: Browser SPA; React + Vite + TypeScript (strict); Node ≥20 tooling.
**Existing Dependencies / Boundaries**: Fresh Vite `react-ts` scaffold (`src/App.tsx`, `main.tsx`). Scripts: `dev`, `build` (`tsc -b && vite build`), `lint`, `preview`. ESLint flat config present.
**Storage / External Systems**: None local. External: the Salary Packaging API over HTTP — `GET/POST /card-transactions`, `GET/PATCH /employee-entitlements[/{id}]` — reached at a configurable base URL (Prism mock or live packaging-card-api). Engine is behind the card API.
**Verification Strategy**: Vitest + React Testing Library (jsdom), mocking `global.fetch`/the client — never a live API. Add `test`/`test:run` scripts. `tsc -b` + ESLint as the build/lint gates.
**Operational Constraints**: Bearer token from env (never committed); HTTPS in non-local; WCAG 2.1 AA; AUD + `YYYY-YY` formatting.
**Scale / Performance Constraints**: Small SPA; single bundle acceptable.

## Repo Reality Check

**Current Entry Points**: `src/main.tsx` → `src/App.tsx` (default Vite demo). Will be replaced by the portal shell.
**Existing Layout Patterns**: None yet (fresh scaffold) — establish `api/`, `config/`, `components/`, `pages/`, `format/` per the architecture constitution.
**Existing Verification / Tooling**: `build` (tsc -b + vite build), `lint` (eslint). **No test runner yet.**
**Missing Prerequisites**: Vitest + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` (dev deps) and a `test` script; a Vitest config (jsdom env); `.env.example` documenting `VITE_API_BASE_URL` / `VITE_API_TOKEN`.

## Constitution Check

_GATE: Must pass before Phase 0; re-check after Phase 1._

- **core**: ✅ React function components + hooks; strict TS; typed client; explicit error states. PASS.
- **architecture**: ✅ `page → hook → api client → (mock|live)`; one base URL; contract-derived types; no `fetch` in components. PASS.
- **user-interface**: ✅ Design tokens (`--color-primary #00529b`, success `#2e7d32`, error `#c62828`; spacing 8/12/16; radius 8px; type 12/14/16/20/24; breakpoints 640/1024; targets ≥44px; contrast ≥4.5:1; WCAG 2.1 AA); loading/empty/error/success per view; AUD + `YYYY-YY`. PASS.
- **testing**: ✅ Vitest + RTL, mock fetch, ≥70% coverage target. (Adds the runner — a justified setup task.) PASS.
- **security**: ✅ Token from env, never committed/logged; React escaping; no local cap rules. PASS.
- **observability**: ✅ Surface errors + correlation id; no token/PII logging. PASS.

Initial Constitution Check: **PASS**.

## Project Structure

### Documentation (this feature)

```
specs/feat-employer-portal-salary-packaging-admin-ui/
├── plan.md  research.md  data-model.md  quickstart.md
├── contracts/api-client-contract.md
├── reference-context.md  spec.md
```

### Repository Surface

**Implementation Shape Decision**: UI feature (SPA) — pages + components + one API client + config + format helpers. No new backend layers.

**Existing Touched Areas**:
- `src/App.tsx`, `src/main.tsx`, `src/App.css`, `src/index.css` — replaced by the portal shell + token CSS.
- `package.json` — add test deps + `test` script.

**Proposed New Files / Folders**:
- `src/config/env.ts` — `VITE_API_BASE_URL`, `VITE_API_TOKEN` (typed config).
- `src/api/types.ts` — types mirroring contract schemas (`CardTransaction`, `CardTransactionList`, `Entitlement`, `EntitlementList`, `FbtCapErrorDetails`, request bodies).
- `src/api/client.ts` — typed client: `listTransactions`, `createTransaction`, `getEntitlement`, `listEntitlements`, `updateEntitlement`; status→typed-result/error mapping (incl. `422` cap-exceeded, `503` unavailable).
- `src/format/money.ts`, `src/format/fbtYear.ts` — AUD + `YYYY-YY` helpers (+ unit tests).
- `src/components/` — `StatePanel` (loading/empty/error), `TransactionsList`, `BalanceSummary`, `EntitlementsPanel`, `SubmitTransactionForm`, `EditEntitlementsForm`, primitives.
- `src/pages/` — `Dashboard`, `EntitlementsAdmin`.
- `src/styles/tokens.css` — the design tokens.
- `vitest.config.ts` + `src/test/setup.ts` (jsdom + jest-dom).
- `.env.example`.

**Rejected Structure Additions**:
- No global state library (hooks + per-view fetch suffice).
- No component library (hand-rolled primitives per constitution).
- Router optional — start with simple in-app view switching; add `react-router` only if navigation grows.

## Phase 0 — Research

**Output**: [research.md](./research.md). Decisions: config via `import.meta.env`; typed client returns discriminated results and throws typed errors; status→UI mapping (`422`→cap-exceeded with details, `503`/network→unavailable, `401`→not-authorised, `404`→not-found); refetch after mutations; Vitest+RTL+jsdom with `fetch` stubbed; tokens applied via `styles/tokens.css`. No unresolved unknowns (two demo-id defaults chosen).

## Phase 1 — Design

**Output**:
- [data-model.md](./data-model.md) — view-model shapes derived from contract schemas; the four view states.
- [contracts/api-client-contract.md](./contracts/api-client-contract.md) — client method signatures + observable status→outcome mapping.
- [quickstart.md](./quickstart.md) — configure env (mock or live), run dev, walk AC-001…AC-009; run tests.

## Coverage Block

| Requirement | Research / Decision | Design Artifact | Quickstart / Verification | Expected Task Coverage |
| --- | --- | --- | --- | --- |
| AC-001 transactions list + states | client.listTransactions + StatePanel | api-client-contract; data-model | quickstart §dashboard | TransactionsList + states + test |
| AC-002 entitlements + states | client.getEntitlement | api-client-contract | quickstart §dashboard | EntitlementsPanel + test |
| AC-003 submit within cap | createTransaction 201 | api-client-contract | quickstart §submit | SubmitTransactionForm + test |
| AC-004 cap-exceeded detail | map 422 FbtCapError | api-client-contract; data-model | quickstart §submit-over | form error UI + test |
| AC-005 form validation | client-side validate before submit | data-model | quickstart §submit-invalid | form validation + test |
| AC-006 authority unavailable | map 503/network → unavailable | api-client-contract | quickstart §down | distinct message + test |
| AC-007 edit entitlements (partial) | updateEntitlement PATCH (changed only) | api-client-contract | quickstart §edit | EditEntitlementsForm + test |
| AC-008 update failure | map error; keep UI unchanged | api-client-contract | quickstart §edit-fail | form error + test |
| AC-009 config source | env base URL + token | research | quickstart §config | config module + test |
| FR-001..003 view balance/entitlements/txns | client reads | data-model | quickstart §dashboard | pages + components |
| FR-004..006 submit + validate | createTransaction + form | api-client-contract | quickstart §submit* | form + tests |
| FR-007 edit entitlements | PATCH partial | api-client-contract | quickstart §edit | form + test |
| FR-008 four states everywhere | StatePanel pattern | data-model | quickstart §dashboard | StatePanel + tests |
| FR-009 unavailable distinct | dedicated UI state | api-client-contract | quickstart §down | test |
| FR-010 configurable source | env config | research | quickstart §config | config + test |
| FR-011 AUD + YYYY-YY | format helpers | data-model | quickstart §dashboard | format unit tests |
| FR-012 no local cap rules | client-only reads | plan structure | quickstart §config | review (no constants) |
| EC-001 empty txns | empty state | data-model | quickstart §dashboard | TransactionsList test |
| EC-002 employee not found | map 404 | api-client-contract | quickstart §dashboard | test |
| EC-003 token missing/rejected | map 401 | api-client-contract | quickstart §config | test |
| EC-004 exact-to-cap | 201 cap_reached | data-model | quickstart §submit | test |

## Phase 2 — Task Planning Approach

Load `.specify/templates/tasks-template.md`. Tasks: setup (Vitest+RTL+jsdom, config, tokens CSS, `.env.example`) → api client + types (+ tests, status mapping) → format helpers (+ tests) → state/components → pages → wire shell (`App.tsx`) → per-AC component/integration tests → verify `build + lint + test`. Order by dependency: config/types → client → components → pages → shell → tests/verify. `[P]` for independent files (format helpers vs client vs tokens).

## Complexity Tracking

_No violations — not applicable._

## Progress Tracking

**Phase Status**:
- [x] Phase 0: Research complete
- [x] Phase 1: Design complete
- [x] Phase 2: Task planning approach described
- [ ] Phase 3: Tasks generated (/sdd-tasks)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none)

---

_Based on Constitution - See `.specify/memory/constitution/`_
