# Tasks: Employer Portal UX Polish — Name Display, Employee Picker, Cap-Usage Bars

**Input**: Design documents from `specs/feat-employer-portal-ux-polish--name-display--employee-picker--cap-usage-bars/`
**Prerequisites**: plan.md, research.md, data-model.md, quickstart.md, reference-context.md
**Branch**: `feature/portal-ux-polish`

## Format: `[ID] [P?] [Source Tags] Description`

- **[P]** = independent file, may run in parallel.
- Paths repo-relative to `employer-portal/`.

---

## Phase A — Setup & Prerequisites

- [x] T001 [FR-003] Add `defaultEmployerId` to `src/config/env.ts`: `defaultEmployerId: import.meta.env.VITE_DEFAULT_EMPLOYER_ID ?? 'ORG_88421'` on the `ApiConfig` interface + `apiConfig` object. Document `VITE_DEFAULT_EMPLOYER_ID` in `.env.example` (not a cap rule — just which employer's roster the picker lists).
- [x] T002 [FR-007][FR-008] In `src/styles/tokens.css` add a single `--color-warning` token (amber, e.g. `#b26a00`, contrast-checked on `--color-surface`) and progress-bar classes: `.bar` (track: full width, `height: 8px`, `background: var(--color-border)`, `border-radius: var(--radius)`, `overflow: hidden`) and `.bar-fill` (`height: 100%`, `border-radius: var(--radius)`, width set inline, clamped ≤100%) with state modifiers `.bar-fill--within { background: var(--color-primary) }`, `.bar-fill--near { background: var(--color-warning) }`, `.bar-fill--reached { background: var(--color-error) }`. No inline literal colours in components.

## Phase B — Pure units (helpers + tests)

- [x] T003 [P] [AC-006][AC-007][AC-008][EC-001] Create `src/display/capThresholds.ts`: export `NEAR_CAP_RATIO = 0.8`, `CAP_REACHED_RATIO = 1.0`, and `capUsageState(used: number, capLimit: number): 'within' | 'near' | 'reached'` — `capLimit <= 0` ⇒ `'reached'`; else `pct = used / capLimit`; `pct >= 1` ⇒ `'reached'`, `pct >= 0.8` ⇒ `'near'`, else `'within'`. Header comment states these are presentation-only display cues, not cap-enforcement rules (BR-001). Add `src/display/capThresholds.test.ts`: 0.5→within, 0.8→near, 0.95→near, 1.0→reached, 1.5→reached, limit 0→reached.
- [x] T004 [P] [AC-001][AC-002][FR-002] Create `src/format/employee.ts`: `employeeLabel({ employee_id, full_name }: { employee_id: string; full_name?: string }): string` returns `full_name` when a non-empty trimmed string, else `employee_id`; `employerLabel({ employer_id, employer_name }: { employer_id: string; employer_name?: string }): string` same rule. Add `src/format/employee.test.ts`: name present → name; missing/blank/whitespace → id; never returns empty.

## Phase C — Presentational components (+ tests)

- [x] T005 [AC-005][AC-006][AC-007][AC-008][EC-001][EC-003] Create `src/components/CapUsageBar.tsx`: props `{ category: string; used: number; capLimit: number }`. Compute `state = capUsageState(used, capLimit)`; `widthPct = capLimit > 0 ? Math.min((used / capLimit) * 100, 100) : 100`. Render a `.bar` track containing a `.bar-fill .bar-fill--<state>` whose `style={{ width: `${widthPct}%` }}`. Set `role="progressbar"`, `aria-valuemin={0}`, `aria-valuemax={capLimit}`, `aria-valuenow={used}`, and `aria-label` including the category and state word (`within cap` / `near cap` / `cap reached`). State must not be colour-only. Add `src/components/CapUsageBar.test.tsx`: within/near/reached apply the right modifier class + label state word; over-cap (`used > capLimit`) clamps width to `100`; zero usage → within; zero limit → reached with no `NaN`.
- [x] T006 [AC-003][AC-004][AC-009][EC-002] Create `src/components/EmployeePicker.tsx`: props `{ employerId: string; value: string; onChange: (employeeId: string) => void }`. Fetch the roster with `useAsync(useCallback(() => apiClient.listEntitlements(employerId), [employerId]))`; map items to `{ id: employee_id, label: employeeLabel(item) }`. When the list is `success` with ≥1 item, render a `<select>` (label "Employee", options show `label — id`) bound to `value`/`onChange`; always also render a manual employee-id text input so a known id can be entered directly. When the list is `loading`, keep the current value usable (manual input shown, no blocking). When `error`/`unavailable` or empty, render only the manual employee-id input (FR-004) — no thrown/swallowed error. Add `src/components/EmployeePicker.test.tsx` (stub `global.fetch` or `apiClient`): populated list renders options and selecting calls `onChange` with the id; empty list → manual input present and functional; list error/unavailable → manual input present; typing in manual input calls `onChange`.

## Phase D — Page wiring (+ extend tests)

- [x] T007 [AC-005] Update `src/components/BalanceSummary.tsx`: for each category row, render a `CapUsageBar` (category, derived `used`, `cat.cap_limit`) alongside the existing limit/used/remaining figures (add a "Usage" cell or a bar row under the table row). Reuse the existing `latestByCategory` `used` value; do not change the existing numeric derivation.
- [x] T008 [AC-001][AC-002][AC-003][AC-004][AC-009] Update `src/pages/Dashboard.tsx`: replace the free-text employee `<input>` with `<EmployeePicker employerId={apiConfig.defaultEmployerId} value={employeeId} onChange={setEmployeeId} />`; add a header showing `employeeLabel(entitlement.data)` + the raw id (muted) and `employerLabel(entitlement.data)` once the entitlement loads (fallback to id when name absent). Keep all existing fetch/refetch wiring intact.
- [x] T009 [AC-009][AC-001][AC-002] Update `src/pages/EntitlementsAdmin.tsx`: replace the free-text employee `<input>` with the same `<EmployeePicker employerId={apiConfig.defaultEmployerId} value={employeeId} onChange={setEmployeeId} />` for selection consistency; show the employee name header (fallback to id) once the entitlement loads. Preserve the existing form-mounted-across-refetch behaviour.
- [x] T010 [AC-001][AC-005] Extend `src/pages/Dashboard.test.tsx`: with the existing stubbed `global.fetch`, assert the loaded employee's name + employer name appear in the header, and that cap-usage progress bars (`role="progressbar"`) render per category. Keep existing assertions passing.

## Phase E — Constraint preservation & validation

- [x] T011 [FR-009] Constraint-preservation check: confirm no cap **amounts** or authoritative thresholds are hardcoded in `src/` (the only cap-related constants are the display ratios `0.8`/`1.0` in `capThresholds.ts`, documented as non-authoritative). Extend the existing README/grep guard (or add one) asserting no `9010`/`2650`/`901000`/`265000` cap constants exist in `src/`, and that components contain no inline cap-colour literals (colours come from tokens).
- [x] T012 [AC-001..AC-009][EC-001..EC-003] Run `npm run build && npm run lint && npm test`; confirm type-check + lint clean and all suites green with coverage ≥70%. Then manually walk `quickstart.md` (name header, picker populated + manual fallback, three bar states incl. over-cap no-overflow) against the running stack or Prism mock; confirm token/visual obligations (within→`--color-primary`, near→`--color-warning`, reached→`--color-error`; track radius `--radius`, height `8px`; fill clamped ≤100%).

---

## Dependencies

- T001, T002 (setup) before page wiring (T007–T009) and component styling (T005).
- T003 before T005 (CapUsageBar uses `capUsageState`).
- T004 before T006, T008, T009 (`employeeLabel`/`employerLabel`).
- T005 before T007 (BalanceSummary renders CapUsageBar).
- T006 before T008, T009 (pages embed EmployeePicker).
- T007–T009 before T010 (Dashboard test asserts wired output).
- Everything before T011, T012.

## Parallel Execution Examples

```
# Independent pure-unit files (after setup):
T003  src/display/capThresholds.ts (+ test)
T004  src/format/employee.ts (+ test)
# T001 and T002 touch different files and can be authored together.
```

## Coverage Audit

| Item | Covered by |
|---|---|
| AC-001 | T004, T008, T009, T010 |
| AC-002 | T004, T008, T009 |
| AC-003 | T006, T008 |
| AC-004 | T006, T008 |
| AC-005 | T005, T007, T010 |
| AC-006 | T003, T005 |
| AC-007 | T003, T005 |
| AC-008 | T003, T005 |
| AC-009 | T006, T008, T009 |
| FR-001 | T008, T009 |
| FR-002 | T004 |
| FR-003 | T001, T006, T008 |
| FR-004 | T006 |
| FR-005 | T008, T009 |
| FR-006 | T005, T007 |
| FR-007 | T002, T003, T005 |
| FR-008 | T002, T005 |
| FR-009 | T011 |
| EC-001 | T003, T005 |
| EC-002 | T006 |
| EC-003 | T005 |

No uncovered AC / FR / EC items.
