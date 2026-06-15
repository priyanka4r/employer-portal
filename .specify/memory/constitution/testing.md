<!--
SYNC IMPACT REPORT
File updated: testing.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled)
Added/Removed sections: none (template structure preserved)
Templates requiring updates: ✅ reviewed, no changes needed
Impact: depends on core.md; aligns with Vitest + React Testing Library
-->

# Constitution Testing Standards

<!--
Section: testing
Priority: critical
Applies to: all projects
Dependencies: [core]
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. Test Coverage Standards

| Coverage Type | Requirement              | Threshold             |
| ------------- | ------------------------ | --------------------- |
| **Overall**   | Vitest coverage on `src/` | ≥ 70% statements      |
| Statement     | Meaningful behaviour covered | ≥ 70%              |
| Branch        | Key conditional UI states (loading/empty/error/success) covered | ≥ 60% |
| Function      | Exported hooks/components/client functions covered | ≥ 70%   |
| Exclusions    | `main.tsx`, generated/asset files, type-only modules | N/A         |

---

## 2. Test Organization Standards

| Test Type             | Location                 | Suffix               | Colocated | Priority |
| --------------------- | ------------------------ | -------------------- | --------- | -------- |
| **Unit Tests**        | next to source in `src/` | `.test.ts(x)`        | Yes       | MUST     |
| **Contract Tests**    | `tests/contract/`        | `.test.ts`           | No        | SHOULD   |
| **Integration Tests** | `src/` (component + client via mocked fetch) | `.test.tsx` | Yes | MUST |
| **Security Tests**    | n/a (no server; see security.md) | —            | —         | COULD    |
| **Flow Tests**        | `tests/flow/`            | `.test.tsx`          | No        | COULD    |
| **Performance Tests** | n/a                      | —                    | No        | COULD    |

### File Organization Examples

```text
src/api/client.ts            + src/api/client.test.ts
src/components/Balance.tsx    + src/components/Balance.test.tsx
src/pages/Dashboard.tsx       + src/pages/Dashboard.test.tsx
```

---

## 3. Test Type Requirements

### Unit Tests

| Requirement           | Description                   | Priority |
| --------------------- | ----------------------------- | -------- |
| Colocation            | Test file sits beside the unit it covers | MUST |
| Naming Convention     | `<unit>.test.ts(x)`           | MUST     |
| Mocking Allowed       | Mock the API client / `fetch`; never hit a live API | MUST |
| External Dependencies | All network calls stubbed (`fetch`/client mock) | MUST |
| Fast Execution        | Sub-second per file under Vitest | SHOULD |

### Integration Tests

| Requirement     | Description                         | Priority |
| --------------- | ----------------------------------- | -------- |
| Location        | Component rendered with React Testing Library, API client backed by a stubbed `fetch` | MUST |
| Real Services   | No live API/engine; deterministic stubbed responses | MUST |
| Setup/Teardown  | Reset mocks between tests (`afterEach`) | MUST |
| Logging         | Quiet by default; assert on rendered output, not logs | MUST |
| Error Scenarios | Cover error + cap-exceeded (422) UI states | MUST |

### Contract Tests

| Requirement            | Description                          | Priority |
| ---------------------- | ------------------------------------ | -------- |
| API Contracts          | Where used, validate the types the portal sends/expects against the shared OpenAPI contract | SHOULD |
| Schema Validation      | Mock responses match contract schemas | SHOULD |
| Backward Compatibility | Type changes tracked to contract version | SHOULD |
| Consumer-Driven        | The portal is a consumer; align fixtures to the contract | SHOULD |

---

## 4. Security Testing Standards

This is a static client with no server-side trust boundary; backend security tests live in the
API/engine repos. The portal's relevant checks:

| Test Category        | Requirement                       | Priority |
| -------------------- | --------------------------------- | -------- |
| **Authentication**   | Client attaches the bearer token to requests | MUST |
| Token Validation     | n/a client-side (API validates)   | COULD    |
| **Input Validation** | Form inputs validated before submit (amount > 0, required fields) | MUST |
| Sanitization         | React escaping relied upon; never `dangerouslySetInnerHTML` with API data | MUST |
| **Secrets**          | No secret committed to the bundle (see security.md) | MUST |

---

## 5. Mocking Standards

| Context               | Mocking Policy                    | Priority |
| --------------------- | --------------------------------- | -------- |
| **Unit Tests**        | Mock the API client or `global.fetch` | MUST |
| External Services     | Always mocked; no live network    | MUST     |
| Database Calls        | n/a (no database)                 | MUST     |
| **Integration Tests** | Stub `fetch` with contract-shaped responses | MUST |
| Critical Services     | Card API / engine always stubbed in tests | MUST |
| Third-party APIs      | Stubbed                           | SHOULD   |

### Mocking Best Practices

| Practice             | Requirement                            | Priority |
| -------------------- | -------------------------------------- | -------- |
| Consistent Framework | Vitest (`vi.fn`, `vi.stubGlobal`) + React Testing Library | MUST |
| Realistic Behavior   | Mock responses mirror contract schemas + status codes | MUST |
| Verify Interactions  | Assert the client called the expected endpoint/payload | SHOULD |
| Clear Mock Setup     | Setup in `beforeEach`; reset in `afterEach` | SHOULD |
| Test Isolation       | No shared mutable state across tests   | MUST     |

---

## 6. Test Execution Requirements

| Requirement        | Description                   | Priority |
| ------------------ | ----------------------------- | -------- |
| Test Isolation     | Each test independent; mocks reset between tests | MUST |
| Parallel Execution | Vitest default parallelism allowed | SHOULD |
