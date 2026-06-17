# Quickstart & Verification: Employer Portal UX Polish

## Automated verification (run from `employer-portal/`)

```bash
npm run build      # tsc -b && vite build — strict types, zero errors
npm run lint       # ESLint clean (zero errors)
npm test           # vitest run — all suites green, coverage ≥70%
```

### Test matrix (each AC/EC → a test)

| Test file | Asserts | Covers |
| --- | --- | --- |
| `src/display/capThresholds.test.ts` | `capUsageState`: 0.5→within, 0.8→near, 0.95→near, 1.0→reached, 1.5→reached, limit 0→reached | AC-006, AC-007, AC-008, EC-001 |
| `src/components/CapUsageBar.test.tsx` | within/near/reached render correct class + `role=progressbar` + state word in label; `widthPct` clamped ≤100 for over-cap; zero usage → within, remaining=limit; zero limit → reached (no NaN) | AC-005, AC-006, AC-007, AC-008, EC-001, EC-003 |
| `src/format/employee.test.ts` | `employeeLabel` returns `full_name` when present, falls back to `employee_id` when absent/blank; `employerLabel` same | AC-001, AC-002, FR-002 |
| `src/components/EmployeePicker.test.tsx` | populated list renders options (label+id) and selecting calls back with id; empty list → manual input present; list error/unavailable → manual input present; selection via manual input works | AC-003, AC-004, AC-009, EC-002 |
| `src/pages/Dashboard.test.tsx` (extended) | name + employer header renders for loaded employee; cap bars render per category; existing flows still pass | AC-001, AC-005 |

## Manual walkthrough

Prereq: stack running (engine :4000, card-api :4010, portal :5173) under Node 22, or portal pointed at the Prism mock.

1. **Name display (AC-001/AC-002)**: Open the dashboard. The header shows the employee's name and employer name (e.g. "Sarah Nguyen — EMP001", employer "Beyond Bank ...") rather than only `EMP001`. Pick an employee whose profile lacks `full_name` → header shows the id, never blank.
2. **Employee picker (AC-003/AC-004/AC-009)**: The employee field is a dropdown listing the employer's employees by name+id. Selecting one reloads transactions, entitlements, and balance. Confirm the same picker appears on the Entitlements tab. Point the portal at an empty/unavailable source → a manual employee-id input is available and works.
3. **Cap-usage bars (AC-005..AC-008)**:
   - A category with low usage shows a primary-coloured bar (within cap).
   - Submit transactions until a category is ≥80% but <100% of its limit → bar switches to the warning treatment and the label reads "near cap".
   - Push to ≥100% → bar shows the error treatment, label "cap reached", and the fill does **not** overflow the track (EC-003).

## Visual / token verification (name each value)

- Within-cap fill colour = `--color-primary` (`#00529b`); near-cap = `--color-warning` (new amber token); cap-reached = `--color-error` (`#c62828`).
- Bar track: border radius `--radius` (`8px`), fixed height `8px`, full-width track; fill width clamped to `100%` (no overflow at over-cap).
- Spacing around bars uses `--space-2` (`8px`) / `--space-3` (`12px`); no inline literal colours or pixel values outside tokens (bar height `8px` is the one explicit value, defined in CSS not inline).
- Name header type uses the existing scale (`--font-16`/`--font-20`); muted id uses `--color-muted`.
- Accessibility: with a screen reader (or by inspecting the DOM), each bar exposes `role=progressbar` + `aria-valuenow/min/max` and a label containing the state word — state is not colour-only.

## Out of scope to verify here

No new endpoints, no add/delete employee, no mock/live in-app toggle, no contract change. (Those are explicit non-goals.)
