# Reference Context: Employer Portal UX Polish — Name Display, Employee Picker, Cap-Usage Bars

**Reference Folder**: `employer-portal`
**Purpose**: Supplementary design and technical context for planning and task generation

## Referenced Files

- `.specify/reference/employer-portal/openapi.yaml` — shared Salary Packaging API contract (`/card-transactions`, `/card-transactions/{id}`, `/employee-entitlements`, `/employee-entitlements/{employee_id}`).
- `.specify/reference/employer-portal/story.md` — employer-portal user stories, acceptance summary, technical notes, and out-of-scope list.

## Business-Relevant Signals

- The portal is a **viewer/editor, not an authority**: all cap and entitlement rules are enforced by the service; the portal only displays figures and derived visual cues (story.md "Context" and US-005/US-007).
- The administrator's core jobs: view an employee's transactions and entitlements, view cap balance, submit transactions, and adjust entitlements. This feature improves the *view/select* experience without adding authority.
- Cap balance is already derived per category from the entitlement cap limit plus the latest transaction's authoritative running figures — this feature visualises those same figures; it introduces no new balance source.
- Loading / empty / error states are expected everywhere (story.md US-001/US-002); the employee selector and progress bars must not regress those states.

## Design & Interaction Signals

- Views in scope: **Dashboard** (transactions, cap balance, entitlements panel, submit form) and **Entitlements Admin** (edit form). Both currently start from an employee-id text input defaulting to `EMP001`; this feature replaces/augments that input with a picker plus a manual fallback, consistently across both views.
- Employer context already used by existing views corresponds to the employer whose employees populate the list (the demo employer, e.g. `ORG_88421`).
- States to preserve for the new selector: list loading, list empty/unavailable (→ manual entry), and a populated list. Progress bars must convey three states (within-cap, near-cap ≥80%, cap-reached ≥100%) both visually and via accessible labels (WCAG 2.1 AA per story.md technical notes).
- en-AU currency and `YYYY-YY` FBT-year formatting remain the display conventions.

## Visual System / Style Tokens

The portal's authoritative design tokens are defined in the project constitution / `src/styles/tokens.css` and MUST be reused verbatim (no new ad-hoc colours):

- Colours: `--color-primary: #00529b`, `--color-success: #2e7d32`, `--color-error: #c62828`.
- Spacing: `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`.
- Radius: `--radius: 8px`.
- Type scale: 12 / 14 / 16 / 20 / 24.

Progress-bar treatments should map to existing tokens: within-cap → primary `#00529b` (or success `#2e7d32`); near-cap → a warning treatment; cap-reached → error `#c62828`. If a warning token does not already exist in `tokens.css`, introduce one token (do not scatter literal colours through components). Confirm the exact token set against `tokens.css` during planning.

## Terminal Behavior & Scope Guards

- **Out of scope (story.md "Out of Scope" + this feature's non-goals)**: authentication/login, any change to the API/engine/contract, creating/adding/deleting employees or entitlements, reversing/refunding transactions, multi-employer admin, i18n beyond en-AU, and any runtime in-app mock/live toggle.
- **Prohibited**: embedding cap amounts or cap thresholds as authoritative rules; the 80%/100% percentages are display cues only and never affect enforcement. The manual employee-id entry path must not be removed.
- No new endpoints — the employee list comes from the existing `GET /employee-entitlements?employer_id=...` (`EntitlementList`); names come from the existing `Entitlement` fields.

## Technical Observations

- **Contract fields already available** (no contract change needed):
  - `Entitlement.full_name?` and `Entitlement.employer_name?` (optional) — source for name display (FR-001/FR-002).
  - `GET /employee-entitlements?employer_id=<org>` → `EntitlementList { items: Entitlement[] }` — source for the employee picker (FR-003); the client already has `listEntitlements`.
  - `EntitlementCategory.cap_limit` plus the latest `CardTransaction.running_cap_used` / `cap_remaining` — already combined in `BalanceSummary` to compute used/remaining per category; reuse these for the progress bar (FR-006).
- **Likely touch points** (confirm in planning): `src/pages/Dashboard.tsx` and `src/pages/EntitlementsAdmin.tsx` (employee selector + name header), `src/components/BalanceSummary.tsx` (progress bars), a new small presentational `EmployeePicker` component, and a new small `CapUsageBar` component. A name-display helper may live alongside `src/format/`.
- The typed API client (`src/api/client.ts`) is the only place that calls the service; components must not call `fetch` directly (story.md technical notes). `listEntitlements` already maps statuses to typed results/errors.
- The employee picker's data fetch should reuse the existing `useAsync` four-state hook so list loading/empty/error degrade to the manual entry without breaking the page.

## Validation & Testing Signals

- Vitest + React Testing Library; tests stub `fetch`/the client and never hit a live API (story.md technical notes).
- New/extended tests should cover: name display with and without `full_name` (AC-001/AC-002); picker populated vs empty/unavailable → manual fallback (AC-003/AC-004); selection loads the employee (AC-005 path); and the three progress-bar states plus over-cap clamp and zero-limit handling (AC-005..AC-008, EC-001, EC-003).
- Maintain the project's coverage threshold (≥70% per testing constitution) and keep build + lint green.

## Implementation-Sensitive Assumptions

- The demo employer id used to populate the picker is the existing default (`ORG_88421`); planning should source it from existing config/defaults rather than hardcoding a new constant in multiple places.
- Percentage = `used / cap_limit`; clamp display width to 100%; treat `cap_limit <= 0` as cap-reached to avoid divide-by-zero (EC-001).
- Near-cap threshold = 80% (inclusive), cap-reached = 100% (inclusive) — these are display constants for visual state only, documented as such (BR-001), and should be defined once.
- `full_name`/`employer_name` are optional; display helper returns the identifier when name is absent (FR-002).

## Open Questions

- None blocking. (Warning-colour token: reuse an existing warning token if present in `tokens.css`; otherwise add a single new token during planning rather than inlining a literal colour.)
