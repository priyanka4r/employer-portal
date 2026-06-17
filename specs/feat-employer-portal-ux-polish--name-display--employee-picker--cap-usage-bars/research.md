# Research: Employer Portal UX Polish

Phase 0 decisions. All choices stay within the existing portal stack and the existing contract; nothing here introduces a new endpoint, type, or cap rule.

## D1 — Employee picker data source

- **Decision**: Populate the picker from the existing `GET /employee-entitlements?employer_id=<org>` (`apiClient.listEntitlements(employerId)`), mapping each `Entitlement` item to `{ id: employee_id, label: employeeLabel(item) }`. Fetch via the existing `useAsync` hook.
- **Rationale**: The method and endpoint already exist and return exactly the list needed (`EntitlementList.items[]` with `employee_id` + optional `full_name`). No client or contract change. Reusing `useAsync` gives loading/empty/error/unavailable handling for free.
- **Alternatives considered**:
  - A dedicated employees endpoint — rejected: doesn't exist; would be a contract change (explicit non-goal).
  - Caching the list globally — rejected: no global store per architecture; per-view fetch is fine at demo scale.

## D2 — Degrade to manual entry (FR-004 / AC-004 / EC-002)

- **Decision**: When the employee list is empty, errored, or unavailable, the picker renders the existing free-text employee-id input instead of (or beside) the dropdown. The page always has a working way to choose an employee. While the list is loading, the currently selected employee remains viewable.
- **Rationale**: Preserves the current capability (never a regression) and satisfies the "manual fallback" requirement; aligns with constitution's "surface errors, no silent failures" — a list failure is visible but non-blocking.
- **Alternatives considered**: Block the page until the list loads — rejected (regresses usability, violates EC-002).

## D3 — Cap-usage percentage + clamp (AC-005, AC-007, AC-008, EC-001, EC-003)

- **Decision**: `pct = capLimit > 0 ? used / capLimit : 1`. Bar fill width = `min(pct, 1) * 100%` (never overflows the track). A `capLimit <= 0` is treated as cap-reached (no headroom) to avoid divide-by-zero.
- **Rationale**: Matches the numbers `BalanceSummary` already derives (`used` from latest transaction `running_cap_used`, falling back to 0; `cap_limit` from the entitlement). Clamping guarantees no visual overflow even for over-cap data (EC-003).
- **Alternatives considered**: Let the bar exceed 100% to "show" overflow — rejected (AC-007/FR-008 require no overflow; the numeric figures already convey the overage).

## D4 — Display thresholds (BR-001, AC-006, AC-008)

- **Decision**: Define once in `src/display/capThresholds.ts`: `NEAR_CAP_RATIO = 0.8`, `CAP_REACHED_RATIO = 1.0`, and `capUsageState(used, limit): 'within' | 'near' | 'reached'`. State = `reached` if `pct >= 1.0`, else `near` if `pct >= 0.8`, else `within`.
- **Rationale**: Single source for the cues; clearly documented as **presentation-only** (not cap enforcement). Keeps the magic numbers out of components and out of any rule path.
- **Alternatives considered**: Inline the numbers in the component — rejected (scatters constants, blurs the "display cue, not a rule" boundary).

## D5 — Accessibility of the bar (WCAG 2.1 AA)

- **Decision**: `CapUsageBar` renders `role="progressbar"` with `aria-valuemin={0}`, `aria-valuemax={capLimit}` (or 100 as percent), `aria-valuenow={used}`, and an `aria-label` / visible label that includes the state word ("within cap" / "near cap" / "cap reached") and the category. State is therefore not conveyed by colour alone.
- **Rationale**: Constitution UI standard requires accessible states; colour-only signalling fails AA.
- **Alternatives considered**: Colour-only bar — rejected (accessibility violation).

## D6 — Name display + fallback (FR-001, FR-002, AC-001, AC-002, BR-003)

- **Decision**: `employeeLabel({ employee_id, full_name })` returns `full_name` when a non-empty string, else `employee_id`. `employerLabel({ employer_id, employer_name })` likewise. The dashboard/admin header shows e.g. "Sarah Nguyen — EMP001" (name + id) and the employer name.
- **Rationale**: `full_name`/`employer_name` are optional in the contract; graceful fallback prevents blank/broken UI (BR-003). Showing both name and id keeps the id discoverable for support.
- **Alternatives considered**: Show name only — rejected (id is operationally useful and is the fallback anyway).

## D7 — Employer id source (config gap)

- **Decision**: Add `defaultEmployerId` to `src/config/env.ts`, sourced from `import.meta.env.VITE_DEFAULT_EMPLOYER_ID ?? 'ORG_88421'`. The dashboard uses it to populate the picker.
- **Rationale**: Avoids scattering the literal `ORG_88421` across pages; keeps it configurable like the base URL/token, consistent with the integration-boundary principle. Not a cap rule — just which employer's roster to list.
- **Alternatives considered**: Hardcode `ORG_88421` in the page — rejected (duplication, not configurable).

## D8 — Warning colour token (token reuse obligation)

- **Decision**: Add a single `--color-warning` token to `tokens.css` (an amber suitable for near-cap, contrast-checked against the light surface) plus minimal `.bar` / `.bar-fill` classes with state modifiers; within→`--color-primary`, near→`--color-warning`, reached→`--color-error`.
- **Rationale**: The design system has no warning colour yet; the constitution forbids ad-hoc inline colours. One named token keeps the system coherent.
- **Alternatives considered**: Reuse `--color-error` for near-cap — rejected (conflates "warning" with "reached", weakening the three-state distinction).
