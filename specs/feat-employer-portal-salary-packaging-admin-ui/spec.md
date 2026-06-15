# Feature Specification: Employer Portal — Salary Packaging Admin UI

**Feature Branch**: `feat-employer-portal-salary-packaging-admin-ui`
**Created**: 2026-06-15
**Status**: Draft
**Input**: User description: "An employer/HR-facing web app to view an employee's FBT cap balance, entitlements, and packaging-card transactions; submit a packaging-card transaction (showing approval and cap-exceeded refusal with detail); and edit an employee's entitlements. Reads/writes via the Beyond Bank Salary Packaging API, configurable to point at the mock or the live service. Loading/empty/error/success states everywhere; cap authority unavailable surfaced distinctly."

---

## User Scenarios & Testing _(mandatory)_

### Primary User Story

An employer/HR administrator opens the portal to manage an employee's salary packaging. They
see the employee's current FBT cap balance, entitlement profile, and recent packaging-card
transactions. They can submit a new card transaction and immediately see whether it was
approved or refused (with a clear reason if it would exceed the ATO cap). They can also adjust
the employee's entitlements — packaging status and which expense categories are enabled. Every
view tells the administrator what's happening: a loading indicator while data is fetched, a
helpful empty state when there's nothing to show, a clear error if something goes wrong, and a
confirmation on success. All figures and decisions come from the salary packaging service; the
portal presents and edits them, it does not compute caps itself.

### Acceptance Criteria

- **AC-001**: **Given** an employee identifier, **When** the administrator opens the dashboard, **Then** the portal shows that employee's packaging-card transactions (date, category, amount, status, running cap used, remaining), with a loading state while fetching, an empty state when there are none, and an error state if the request fails.
- **AC-002**: **Given** an employee identifier, **When** the dashboard loads, **Then** the portal shows the employee's packaging status and per-category entitlements (enabled/disabled and cap limit), with loading/empty/error states.
- **AC-003**: **Given** a transaction with all required details and an amount greater than zero, **When** the administrator submits it, **Then** the portal shows a success confirmation including the approved transaction and the updated running cap used and remaining, and the transaction appears in the list.
- **AC-004**: **Given** a transaction whose amount would exceed the employee's remaining cap, **When** it is submitted, **Then** the portal shows a cap-exceeded message stating the cap limit, amount used, amount remaining, transaction amount, shortfall, and FBT year, and shows no success confirmation.
- **AC-005**: **Given** the transaction form, **When** a required field is missing or the amount is not greater than zero, **Then** the portal shows inline validation messages and does not submit.
- **AC-006**: **Given** the salary packaging service (or its cap authority) is unavailable, **When** the administrator submits a transaction, **Then** the portal shows a distinct "cap authority unavailable — please retry" message, not a generic failure and not a success.
- **AC-007**: **Given** an employee's entitlement profile, **When** the administrator changes the packaging status and/or toggles a category and saves, **Then** the portal submits only the changed fields, shows a success confirmation, and displays the refreshed profile.
- **AC-008**: **Given** an entitlement update, **When** the service rejects it or is unavailable, **Then** the portal shows a clear error and the displayed profile remains unchanged.
- **AC-009**: **Given** a configured data source (mock or live service), **When** the portal makes requests, **Then** it targets the configured source, and changing the configuration switches the source without code changes.

### User-Visible Outcomes

- Dashboard showing balance/entitlements/transactions with explicit loading, empty, error, and populated states.
- Success confirmations for submitted transactions and saved entitlement changes.
- A cap-exceeded refusal that explains the numbers (limit, used, remaining, amount, shortfall, FBT year).
- A distinct, recognisable "cap authority unavailable" message separate from ordinary errors.
- Currency shown in AUD and FBT year shown in `YYYY-YY` form.

### Edge Cases

- **EC-001**: What happens when the employee has no transactions? → An empty state invites the administrator to submit one; no error.
- **EC-002**: What happens when the requested employee is not found? → A not-found message, not a blank screen.
- **EC-003**: What happens when the access token is missing or rejected? → A clear "not authorised — check access" message rather than a silent failure.
- **EC-004**: What happens when a transaction exactly equals the remaining cap? → It is accepted and the balance shows the cap fully used.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The portal MUST display an employee's packaging-card transactions for the relevant FBT year, sourced from the salary packaging service.
- **FR-002**: The portal MUST display an employee's entitlement profile (packaging status and per-category enablement and cap limit), sourced from the service.
- **FR-003**: The portal MUST display the employee's FBT cap balance figures (limit, used, remaining) as reported by the service.
- **FR-004**: The portal MUST let the administrator submit a packaging-card transaction and show the approved result on success.
- **FR-005**: The portal MUST show a cap-exceeded refusal with limit, used, remaining, transaction amount, shortfall, and FBT year when the service refuses on cap grounds; nothing is shown as approved.
- **FR-006**: The portal MUST validate the transaction form (required fields, amount greater than zero) before submitting.
- **FR-007**: The portal MUST let the administrator update an employee's entitlements, sending only changed fields, and show the refreshed profile on success.
- **FR-008**: The portal MUST present every asynchronous view in one of four explicit states: loading, empty, error, or populated/success.
- **FR-009**: The portal MUST surface a "cap authority unavailable" condition distinctly from ordinary errors and from a successful or refused outcome.
- **FR-010**: The portal MUST be configurable to read/write against either the mock or the live salary packaging service without code changes.
- **FR-011**: The portal MUST present figures using AUD currency formatting and FBT years in `YYYY-YY` form.
- **FR-012**: The portal MUST NOT compute or store FBT cap rules or balances itself; all such values come from the service.

### Business Rules

- **BR-001**: The salary packaging service is the single source of truth for cap limits, balances, entitlements, and transaction outcomes; the portal only presents and edits them.
- **BR-002**: A transaction is shown as approved only when the service confirms it; a refusal or an unavailable authority is never shown as success.
- **BR-003**: The FBT year is expressed as `YYYY-YY` and monetary amounts as AUD.

### Assumptions & Scope Boundaries

#### Assumptions

- A valid access token for the salary packaging service is available to the portal by configuration.
- A single employer administrator persona uses the portal; there is no multi-tenant administration in this scope.

#### Explicit Non-Goals

- Authentication/login flows (a configured access token is assumed).
- Changing the salary packaging service, the cap authority, or the shared API contract.
- Reversing or refunding transactions; bulk operations; reporting/exports.
- Languages or locales beyond English (Australia).

#### Prohibited Behaviors

- The portal MUST NOT re-implement or locally store FBT cap rules or balances.
- The portal MUST NOT present a refused or failed transaction as approved.
- The portal MUST NOT fail silently — every async outcome maps to a visible state.

### Key Entities

- **Employee packaging position**: an employee's FBT cap balance and entitlement profile for an FBT year (owned by the service).
- **Packaging-card transaction**: a card purchase with amount, category, date, status, and resulting running cap used/remaining (owned by the service).
- **Entitlement profile**: the employee's packaging status and per-category enablement/cap limit (owned by the service; editable via the portal).
- **Data source configuration**: the selected target (mock or live service) and access token used for requests.

---

## Review & Acceptance Checklist

### Content Quality

- [x] No implementation details (languages, frameworks, APIs, implementation identifiers, or file paths)
- [x] No tech-stack or code-structure detail leaked from reference artifacts
- [x] No `Reference Context` analysis section embedded in `spec.md`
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
- [x] Short prompts did not silently broaden the feature
- [x] Acceptance criteria cover all distinct observable scenarios supported by the prompt or validated reference material
- [x] No inferred behavior was added beyond the prompt, validated reference material, or explicit business rules
- [x] Dependencies and assumptions identified

---

## Execution Status

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

---
