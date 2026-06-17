# Feature Specification: Employer Portal UX Polish — Name Display, Employee Picker, Cap-Usage Bars

**Feature Branch**: `feat-employer-portal-ux-polish--name-display--employee-picker--cap-usage-bars`
**Created**: 2026-06-16
**Status**: Draft
**Input**: User description: "Employer Portal UX polish (portal-only; uses the existing Salary Packaging API contract, no new endpoints). (1) Display the employee's human-readable name and employer name instead of only the raw id. (2) Replace the free-text employee id input with an employee picker populated from the employer's employee list, with a manual fallback. (3) Cap-usage progress bars per category with a near-cap visual warning, derived from data the dashboard already loads. Presentation-only — the portal holds no cap rules; the service remains the cap authority."

## User Scenarios & Testing _(mandatory)_

### Primary User Story

An employer/HR administrator opens the portal to review and manage an employee's salary-packaging position. Today they must type a raw employee identifier (for example `EMP001`) and they only ever see that identifier on screen, and cap balances are shown only as numbers in a table. This feature makes the portal easier to read and operate: the administrator picks an employee from a list of that employer's known employees, sees the employee's real name and employer name on screen, and reads each category's cap usage as a progress bar that visibly warns when usage is approaching or has reached the cap.

### Acceptance Criteria

- **AC-001**: **Given** an employee whose profile includes a human-readable name, **When** the administrator views the dashboard for that employee, **Then** the portal displays the employee's name and the employer name prominently alongside the employee identifier.
- **AC-002**: **Given** an employee whose profile does not include a human-readable name, **When** the administrator views that employee, **Then** the portal falls back to displaying the employee identifier without showing a blank or broken name.
- **AC-003**: **Given** an employer with one or more known employees, **When** the administrator opens the dashboard, **Then** the portal presents a selectable list of those employees (each shown by name and identifier) and selecting one loads that employee's transactions, entitlements, and balance.
- **AC-004**: **Given** the employee list cannot be loaded or is empty, **When** the administrator needs to choose an employee, **Then** the portal still allows the administrator to enter an employee identifier manually so the dashboard remains usable.
- **AC-005**: **Given** an employee's entitlement categories with cap limits and current usage, **When** the administrator views the cap balance, **Then** each category shows a progress bar representing used versus the cap limit, in addition to the existing limit / used / remaining figures.
- **AC-006**: **Given** a category whose usage is at or above 80% of its cap limit but below 100%, **When** the administrator views the cap balance, **Then** that category's progress bar is shown with a distinct "near cap" visual treatment and an accessible label conveying the near-cap state.
- **AC-007**: **Given** a category whose usage is at or above 100% of its cap limit, **When** the administrator views the cap balance, **Then** that category's progress bar is shown with a distinct "cap reached" visual treatment and an accessible label conveying the cap-reached state, and the bar does not visually overflow its track.
- **AC-008**: **Given** a category whose usage is below 80% of its cap limit, **When** the administrator views the cap balance, **Then** that category's progress bar is shown in the normal (within-cap) visual treatment.
- **AC-009**: **Given** the same employee selector appears on both the dashboard and the entitlements-admin view, **When** the administrator selects or enters an employee in either view, **Then** that view loads the selected employee using the same selection behavior.

### User-Visible Outcomes

- The employee's real name and employer name appear on screen instead of only a raw identifier.
- An employee can be chosen from a list rather than typed, with each entry showing a name and identifier.
- A manual identifier entry remains available whenever the list is empty or unavailable.
- Each cap category renders a progress bar whose fill reflects used-versus-limit.
- Progress bars visibly distinguish within-cap, near-cap (≥80%), and cap-reached (≥100%) states, with accessible labels for assistive technology.

### Edge Cases

- **EC-001**:
  - What happens when an employee has no recorded usage for a category? The progress bar shows zero usage in the within-cap treatment and the remaining figure equals the cap limit.
  - How does the portal handle a cap limit of zero? The bar must not divide by zero; the category is treated as cap-reached (no headroom) without error.
- **EC-002**:
  - What happens when the employee list loads but contains only the currently selected employee? The selector still functions and the manual entry remains available.
  - How does the portal behave while the employee list is still loading? Employee selection does not block viewing the currently selected employee, and the dashboard does not show a broken or empty selector.
- **EC-003**:
  - What happens when reported usage exceeds the cap limit (over-cap)? The bar is capped at full width (no overflow) and shown in the cap-reached treatment; the underlying figures are still shown accurately.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The portal MUST display an employee's human-readable name and employer name, when available in the employee's profile, alongside the employee identifier on the dashboard and the entitlements-admin view.
- **FR-002**: The portal MUST fall back to the employee identifier for display when a human-readable name is not available, without showing blank or placeholder-looking output.
- **FR-003**: The portal MUST let the administrator choose an employee from a list of the employer's known employees, with each entry identifiable by name and identifier.
- **FR-004**: The portal MUST retain a manual employee-identifier entry path that is usable whenever the employee list is empty or cannot be loaded.
- **FR-005**: Selecting or entering an employee MUST load that employee's transactions, entitlements, and cap balance.
- **FR-006**: The portal MUST render a per-category cap-usage progress bar representing used versus cap limit, in addition to the existing numeric limit / used / remaining values.
- **FR-007**: The portal MUST visually and accessibly distinguish three cap-usage states per category: within cap (below 80%), near cap (at or above 80% and below 100%), and cap reached (at or above 100%).
- **FR-008**: The cap-usage progress bar MUST NOT visually overflow its track when reported usage meets or exceeds the cap limit.
- **FR-009**: The portal MUST continue to source all displayed names, identifiers, cap limits, usage, and remaining values from the existing service responses, and MUST NOT introduce any locally held cap thresholds or cap rules.

### Business Rules

- **BR-001**: The 80% near-cap and 100% cap-reached thresholds are presentation-only visual cues computed from service-provided usage and cap-limit values; they are not cap-enforcement rules and do not change whether a transaction is allowed.
- **BR-002**: The cap authority remains the service. The portal displays cap figures and derived visual cues only; it never decides cap outcomes.
- **BR-003**: Employee name and employer name are optional in the profile; their absence must degrade gracefully to identifier-only display.

### Assumptions & Scope Boundaries

#### Assumptions

- The employer context (the employer whose employees populate the list) is the one already used by the portal's existing views.
- Per-category cap usage and remaining figures are available from the data the dashboard already loads; no additional balance source is introduced.
- A human-readable employee name and employer name may be present in the employee's profile and, when present, are suitable to display.

#### Explicit Non-Goals

- No new service endpoints, contract changes, engine changes, or card-API changes.
- No ability to create, add, or delete employees or entitlements.
- No runtime in-app toggle to switch between mock and live data sources (configuration remains as today).
- No dedicated cap-balance lookup beyond what the dashboard already loads.
- No multi-employer administration, internationalisation beyond the existing en-AU formatting, or authentication/login changes.

#### Prohibited Behaviors

- The portal MUST NOT embed or hardcode cap amounts or cap thresholds as authoritative rules (the near-cap/cap-reached percentages are display cues only).
- The portal MUST NOT decide, override, or simulate cap enforcement outcomes.
- The portal MUST NOT remove the manual employee-identifier entry path.

### Key Entities _(include if feature involves data)_

- **Employee profile**: Represents an employee's packaging profile, including identifier, optional human-readable name, employer identifier, optional employer name, packaging status, and per-category entitlements with cap limits.
- **Employer employee list**: The set of employees belonging to an employer, used to populate the employee selector; each entry carries at least an identifier and (when available) a name.
- **Cap category usage**: Per-category cap limit, amount used, and amount remaining for the relevant FBT year, used to render the progress bar and its state.

---

## Review & Acceptance Checklist

_GATE: Automated checks run during main() execution_

### Content Quality

- [x] No implementation details (languages, frameworks, APIs, implementation identifiers, or file paths)
- [x] No tech-stack, CSS implementation detail, or code-structure detail leaked from reference artifacts
- [x] No `Reference Context` analysis section embedded in `spec.md` (reference analysis belongs in `reference-context.md`)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] Reference material translated into business language only
- [x] Exact user-facing copy preserved when a validated source clearly specifies it
- [x] All mandatory sections completed

### Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Prototype-only or limited-scope flows explicitly state what must NOT happen
- [x] Short prompts did not silently broaden the feature beyond the given input or validated reference material
- [x] Acceptance criteria cover all distinct observable scenarios supported by the prompt or validated reference material
- [x] No inferred behavior was added beyond the prompt, validated reference material, or explicit business rules
- [x] Dependencies and assumptions identified

---

## Execution Status

_Updated by main() during processing_

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

---
