<!--
SYNC IMPACT REPORT
File updated: architecture.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled)
Added/Removed sections: none (template structure preserved)
Templates requiring updates: ✅ reviewed, no changes needed
Impact: depends on core.md (React + Vite + TS SPA)
-->

# Constitution Architecture Standards

<!--
Section: architecture
Priority: high
Applies to: all projects
Dependencies: [core]
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. Architectural Principles

| Principle                      | Description                         | Priority |
| ------------------------------ | ----------------------------------- | -------- |
| **Design Pattern**             | Component-based SPA: presentational components + a single typed API client layer | MUST |
| Responsibility Boundaries      | Components render + handle interaction; the API client owns all network + error mapping; no fetch logic in components | MUST |
| State Management               | Local component state + hooks; server data fetched per view (no global store unless justified by RFC) | MUST |
| Interface Contracts            | The shared OpenAPI contract is authoritative; request/response types are derived from it, never invented | MUST |
| Surface / Component Separation | Pages compose feature components; feature components compose primitives; API access only via the client | MUST |
| Integration Boundary Pattern   | One configurable base URL points the client at the Prism mock or the live packaging-card-api | MUST |
| Performance Constraints        | First view interactive quickly; avoid unnecessary re-renders and refetches | SHOULD |

---

## 2. Structure and Boundary Standards

| Structure Element                 | Responsibility                 | Pattern               |
| --------------------------------- | ------------------------------ | --------------------- |
| **Surface / Entry Points**        | `pages/` route-level views | Composed React pages |
| **Workflows / Application Logic** | hooks (`use*`) coordinating fetch + UI state | Custom hooks |
| **Interfaces / Contracts**        | `api/` typed client + contract-derived types | Single client module |
| **Data / State Shapes**           | `types/` mirroring OpenAPI schemas | TypeScript interfaces |
| **Validation / Policy Layers**    | form input checks before submit; trust the contract for shapes | Lightweight client-side validation |
| **Integrations / Adapters**       | `config/` base-URL + auth-token resolution | Env-driven config module |

### Structure Flow Pattern

```text
page → hook → api client → (Prism mock | live card API) → typed response → UI state → render
```

### Interaction / Operation Standards

- Components never call `fetch` directly; they call the typed API client.
- Every data view models four states: loading, empty, error, success.
- The base URL and auth token come from config (Vite env), not hardcoded in components.

---

## 3. State, Persistence, and Schema Standards

| Guideline                       | Requirement                    | Priority    |
| ------------------------------- | ------------------------------ | ----------- |
| **State Ownership**             | The API (mock or live) owns all packaging data; the portal holds only transient view state | MUST |
| **Identifier Strategy**         | Use the ids returned by the API (`transaction_id`, `employee_id`, `employer_id`) verbatim | MUST |
| **Schema / Contract Evolution** | Types track the shared OpenAPI contract; a contract change drives a type change, not the reverse | MUST |
| Lookup / Index Strategy         | N/A (no local datastore) | CONDITIONAL |
| Retention / Expiration          | No persistent client storage of packaging data | CONDITIONAL |
| Synchronization / Consistency   | Refetch after a successful mutation (submit/patch) to reflect authoritative state | SHOULD |
| Capacity / Scaling              | Static assets scale via CDN; no server state | SHOULD |
| Migration / Backfill            | N/A | CONDITIONAL |

---

## 4. Security and Trust Boundaries

| Security Layer                   | Requirement                            | Priority | Implementation Guidance                    |
| -------------------------------- | -------------------------------------- | -------- | ------------------------------------------ |
| **Defense in Depth**             | Client-side validation is UX only; the API remains the authority | MUST | Never trust the client for cap/limit rules |
| **Least Privilege / Zero Trust** | Send only the configured bearer token; request only needed data | MUST | No elevation client-side |
| Identity / Access Control        | Bearer token attached to every API call | MUST | Token from config, not source |
| Sensitive Data Handling          | Don't persist or log employee/transaction data beyond the view | MUST | See security.md |
| **Security Monitoring**          | Surface API errors clearly; no silent failures | MUST | Error boundary + per-view error state |
| Auditability                     | The API/engine own the audit trail; the portal is a viewer | MUST | No client-side audit log |
| **Encryption**                   | All API calls over HTTPS in non-local environments | MUST | Config enforces scheme |
| Key / Secret Management          | No secrets in the bundle; see security.md | MUST | Env-injected, never committed |
