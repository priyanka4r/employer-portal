# Implementation Plan: Employer Portal UX Polish — Name Display, Employee Picker, Cap-Usage Bars

**Branch**: `feature/portal-ux-polish` | **Date**: 2026-06-16 | **Spec**: `./spec.md`
**Input**: Feature specification from `./spec.md` and supplementary context from `./reference-context.md`

## Summary

- **User-visible outcomes**: The admin sees the employee's real name + employer name (not just `EMP001`); chooses an employee from a dropdown of the employer's known employees (with a manual-id fallback); and reads each cap category as a progress bar that turns "near cap" at ≥80% and "cap reached" at ≥100%.
- **Implementation constraints**: Portal-only. No contract/endpoint/engine/card-API change. All data comes from the existing typed client (`listEntitlements`, `getEntitlement`, `listTransactions`). Components never call `fetch`; the API stays the cap authority. Design tokens from `tokens.css` reused verbatim.
- **Prohibited behaviors**: No hardcoded cap amounts or thresholds as *rules* (80%/100% are display cues only); no cap-enforcement decisions client-side; never remove the manual employee-id entry; no in-app mock/live toggle; no add/delete employee.

## Minimal Change Hypothesis

The smallest shape: reuse all existing data flows and add **two small presentational components** (`EmployeePicker`, `CapUsageBar`) plus a tiny **display helper** (`employeeLabel`) and one **display-constants module** (near-cap/cap-reached thresholds). Wire them into the two existing pages (`Dashboard`, `EntitlementsAdmin`) and `BalanceSummary`. Add one env-sourced `defaultEmployerId` to config so the picker knows which employer to list. No new hooks beyond reusing `useAsync`; no new client methods (all needed methods already exist).

## Technical Context

**Runtime / Language Context**: React 19 + Vite + TypeScript (strict). Existing repo, established patterns.
**Existing Dependencies / Boundaries**: Typed `ApiClient` (`src/api/client.ts`) with `listEntitlements(employerId)`, `getEntitlement`, `listTransactions`; `useAsync` four-state hook; `StatePanel`; `BalanceSummary` already derives per-category used/remaining; design tokens in `src/styles/tokens.css`.
**Storage / External Systems**: None client-side. Data via the Salary Packaging API (mock or live card API) through the existing client.
**Verification Strategy**: Vitest + React Testing Library (jsdom), `fetch`/client stubbed (never live). `tsc -b` build + ESLint clean. Coverage ≥70% (testing constitution). Matches existing test setup.
**Operational Constraints**: WCAG 2.1 AA — progress-bar state must be conveyed by accessible label, not colour alone. en-AU currency + `YYYY-YY` formatting preserved. Token reuse (no ad-hoc colours).
**Scale / Performance Constraints**: Trivial; one extra list fetch (employees) per employer, reusing existing fetch patterns. No new re-render hot paths.

## Repo Reality Check

**Current Entry Points**: `src/pages/Dashboard.tsx`, `src/pages/EntitlementsAdmin.tsx` (both start from a free-text employee-id input defaulting to `EMP001`); `src/components/BalanceSummary.tsx` (per-category table).
**Existing Layout Patterns**: page → `useAsync(useCallback(() => apiClient.X, [deps]))` → `StatePanel` → presentational component. CSS classes (`.card`, `.field`, `.grid`, `table`) from `tokens.css` / global stylesheet.
**Existing Verification / Tooling**: `npm run build` (`tsc -b && vite build`), `npm run lint`, `npm test` (vitest run). Test files colocated `*.test.tsx` / `*.spec.ts`; `global.fetch` stubbed in page tests.
**Missing Prerequisites**: No `defaultEmployerId` in config today — add one env-sourced value (fallback `ORG_88421`). No warning colour token in `tokens.css` — add a single `--color-warning` token (and small progress-bar classes) rather than inlining literals.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- **Architecture — API access only via the typed client; no `fetch` in components**: PASS — picker uses `apiClient.listEntitlements`; no new fetch sites.
- **Architecture — contract is authoritative; types derived, not invented**: PASS — uses existing `Entitlement.full_name`/`employer_name`, `EntitlementList`, `EntitlementCategory.cap_limit`, `CardTransaction.running_cap_used/cap_remaining`. No new wire types.
- **Core — TS strict, ESLint clean, function components + hooks**: PASS.
- **Security/Trust — client validation is UX only; API is the authority; no client-side cap rules**: PASS — 80%/100% are display cues (BR-001), documented as non-authoritative.
- **UI — four states everywhere; tokens reused; WCAG AA**: PASS — picker reuses `useAsync`/`StatePanel`; bars carry accessible labels; new state conveyed by label + token colour.
- **Observability — surface errors, no silent failures**: PASS — picker list failure degrades to visible manual entry, not a swallowed error.

Initial Constitution Check: **PASS** (no violations; no Complexity Tracking needed).

## Project Structure

### Documentation (this feature)

```
specs/feat-employer-portal-ux-polish--name-display--employee-picker--cap-usage-bars/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output (view-model shapes; no new contract types)
├── quickstart.md        # Phase 1 output (manual + automated verification)
├── reference-context.md # From /sdd-specify -ref
└── tasks.md             # Phase 2 output (/sdd-tasks — NOT created here)
```

No `contracts/` artifact: this feature introduces **no new external contract** (no endpoints, no request/response shape changes). The "contract" it honours is the existing `openapi.yaml`; a structured contract artifact would add no planning value.

### Repository Surface

**Implementation Shape Decision**: UI interaction polish over existing pages/components — presentational additions + light wiring. No new layers (no service/repository/middleware).

**Existing Touched Areas**:

- `src/pages/Dashboard.tsx` — replace free-text employee input with `EmployeePicker` (manual fallback retained); show name/employer header from the loaded entitlement.
- `src/pages/EntitlementsAdmin.tsx` — same `EmployeePicker` for selection consistency (AC-009); name header.
- `src/components/BalanceSummary.tsx` — render a `CapUsageBar` per category alongside existing figures.
- `src/config/env.ts` — add env-sourced `defaultEmployerId` (fallback `ORG_88421`).
- `src/styles/tokens.css` — add one `--color-warning` token + small `.bar` / `.bar-fill` (state-modifier) classes.

**Proposed New Files / Folders (only if justified)**:

- `src/components/EmployeePicker.tsx` — dropdown from `listEntitlements(employerId)` via `useAsync`; emits selected employee id; renders manual-id input when list empty/unavailable. Why: reused by two pages (AC-003, AC-004, AC-009).
- `src/components/CapUsageBar.tsx` — pure presentational bar given `used`, `capLimit`; computes percent (clamped) + state (within/near/reached) + accessible label. Why: encapsulates AC-005..AC-008, EC-001, EC-003.
- `src/format/employee.ts` — `employeeLabel({ employee_id, full_name })` returns name or falls back to id (FR-002); `employerLabel` likewise. Why: shared by header + picker options.
- `src/display/capThresholds.ts` — exports `NEAR_CAP_RATIO = 0.8`, `CAP_REACHED_RATIO = 1.0` and a `capUsageState(used, limit)` helper. Why: define display thresholds once, clearly labelled non-authoritative (BR-001).
- Colocated tests: `EmployeePicker.test.tsx`, `CapUsageBar.test.tsx`, `format/employee.test.ts`, `display/capThresholds.test.ts`; extend `Dashboard.test.tsx`.

**Rejected Structure Additions**:

- New hook for the employee list — rejected; `useAsync` + `useCallback` already covers it.
- New API client method — rejected; `listEntitlements` already exists.
- Global state/store for selected employee — rejected; local page state is sufficient (architecture: no global store without RFC).
- A `/contracts/` artifact — rejected; no new external contract.

## Phase 0: Outline & Research

See `research.md`. Key decisions:
- **Picker data source**: existing `GET /employee-entitlements?employer_id` via `listEntitlements`; degrade to manual entry on empty/error (reuse `useAsync` states).
- **Cap percent math**: `pct = capLimit > 0 ? used / capLimit : 1`; clamp bar width to `min(pct, 1) * 100%`; `capLimit <= 0` ⇒ cap-reached (avoids divide-by-zero, EC-001).
- **State thresholds**: within `< 0.8`, near `>= 0.8 && < 1.0`, reached `>= 1.0` — display cues only (BR-001).
- **Accessibility**: bar uses `role="progressbar"` with `aria-valuenow/min/max` + a text label encoding the state ("near cap" / "cap reached") so state isn't colour-only.
- **Name display**: `full_name` then fallback to `employee_id`; employer via `employer_name` then `employer_id`.

## Phase 1: Design & Contracts

- **data-model.md**: view-model shapes (`EmployeeOption`, `CapUsageState`) derived from existing contract types — no new wire types.
- **quickstart.md**: manual walkthrough (mock + live) + the automated test matrix mapping each AC/EC to a test.
- No `/contracts/` artifact (justified above).

Verification expectations (constitution + repo tooling):
- Automated: Vitest/RTL unit tests for `CapUsageBar` (3 states + over-cap clamp + zero-limit), `employeeLabel` (name vs fallback), `EmployeePicker` (populated / empty / unavailable → manual), and a `Dashboard` test asserting name header + bars render. `tsc -b` + ESLint clean. Coverage ≥70%.
- Manual visual (token obligations, each value named): bar fill colours map to `--color-primary #00529b` (within), new `--color-warning` (near), `--color-error #c62828` (reached); track radius `--radius 8px`; spacing via `--space-2 8px` / `--space-3 12px`; bar track height fixed at `8px`; fill width clamped to `100%` (no overflow). Verify against mock and live.

## Coverage Block

| Requirement | Research / Decision | Design Artifact | Quickstart / Verification | Expected Task Coverage |
| --- | --- | --- | --- | --- |
| AC-001 (name + employer shown) | name-display decision | data-model `EmployeeOption` | quickstart step + Dashboard test | `format/employee.ts`, Dashboard/Admin header |
| AC-002 (fallback to id) | `employeeLabel` fallback | data-model | `employee.test.ts` | `format/employee.ts` + test |
| AC-003 (employee picker) | picker source decision | data-model `EmployeeOption` | `EmployeePicker.test.tsx` | `EmployeePicker.tsx` + wiring |
| AC-004 (manual fallback) | degrade-on-empty/error | data-model | `EmployeePicker.test.tsx` | `EmployeePicker.tsx` |
| AC-005 (bar per category) | cap percent math | `CapUsageBar` | `CapUsageBar.test.tsx` + Dashboard test | `CapUsageBar.tsx`, `BalanceSummary` wiring |
| AC-006 (near-cap ≥80%) | threshold decision | `capThresholds.ts` | `CapUsageBar.test.tsx` | `capThresholds.ts`, `CapUsageBar.tsx` |
| AC-007 (cap-reached ≥100%, no overflow) | clamp + threshold | `capThresholds.ts` | `CapUsageBar.test.tsx` | `CapUsageBar.tsx` |
| AC-008 (within-cap <80%) | threshold decision | `capThresholds.ts` | `CapUsageBar.test.tsx` | `CapUsageBar.tsx` |
| AC-009 (consistent selector both views) | shared component | `EmployeePicker` | manual + tests | `EmployeePicker.tsx` in both pages |
| FR-001..FR-009 | per above | per above | quickstart matrix | per above |
| EC-001 (zero usage / zero limit) | clamp + zero-limit ⇒ reached | `CapUsageBar` | `CapUsageBar.test.tsx` | `CapUsageBar.tsx` |
| EC-002 (single-employee / loading list) | useAsync states | `EmployeePicker` | `EmployeePicker.test.tsx` | `EmployeePicker.tsx` |
| EC-003 (over-cap clamp) | width clamp | `CapUsageBar` | `CapUsageBar.test.tsx` | `CapUsageBar.tsx` |

## Phase 2: Task Planning Approach

- Load `tasks-template.md`; generate tasks from this plan, data-model, quickstart, and the Coverage Block.
- Order: (1) setup — `defaultEmployerId` config + `--color-warning` token / bar CSS; (2) pure units first (`capThresholds`, `employee` helper) with tests; (3) presentational components (`CapUsageBar`, `EmployeePicker`) with tests; (4) wire pages (`BalanceSummary`, `Dashboard`, `EntitlementsAdmin`) + extend Dashboard test; (5) full verify (build + lint + test + manual quickstart).
- Mark [P] only for independent files (e.g. `capThresholds` vs `employee` helper).
- Every AC/EC mapped to ≥1 task per the Coverage Block.

## Progress Tracking

**Phase Status**:

- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:

- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [x] Complexity deviations documented (none)

---

_Based on Constitution - See `.specify/memory/constitution/`_
