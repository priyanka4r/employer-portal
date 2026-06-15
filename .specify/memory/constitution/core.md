<!--
SYNC IMPACT REPORT
File updated: core.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled)
Added sections: none (template structure preserved)
Removed sections: none
Templates requiring updates: ✅ plan-template / spec-template / tasks-template reviewed — no changes needed
Impact on other constitution files: establishes the React + Vite + TS stack that architecture.md, testing.md, security.md, observability.md, and user-interface.md build on
Follow-up TODOs: none
-->

# Constitution Core Standards

<!--
Section: core
Priority: critical
Applies to: all projects
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. Technology Stack Standards

| Component            | Requirement                       | Priority |
| -------------------- | --------------------------------- | -------- |
| **Runtime**          | Browser (ES2022); Node.js ≥ 20 for build/test tooling | MUST |
| **Language**         | TypeScript ^5                     | MUST     |
| Language Strictness  | `strict: true` in tsconfig; no implicit `any`; no non-null `!` except in tests | MUST |
| Language Linting     | ESLint (typescript-eslint + react-hooks + react-refresh) clean, zero errors | MUST |
| **Compute Platform** | Static single-page app built by Vite; served as static assets (any static host/CDN) | MUST |
| **Database**         | None — the portal is a stateless client; all data is read/written via the Salary Packaging API | MUST |

### Technology Prohibitions (WON'T without RFC)

- Alternative runtimes without formal RFC approval
- Class components or legacy lifecycle methods — function components + hooks only
- Direct `fetch` calls scattered through components — all network access goes through the typed API client
- Alternative compute platforms (server-rendered frameworks) without RFC approval
- A client-side database or long-lived local persistence of packaging data without RFC approval

---

## 2. Coding Standards

| Area               | Standard                      | Enforcement |
| ------------------ | ----------------------------- | ----------- |
| **Language**       | TypeScript function components + hooks; ESM imports | MUST |
| **Type Safety**    | Request/response types mirror the OpenAPI contract; no `any` at API boundaries | MUST |
| **Async Patterns** | `async/await` with `try/catch`; loading + error states modelled explicitly | MUST |
| **Modularity**     | Feature-oriented folders (`api/`, `components/`, `pages/`, `config/`); small composable components | MUST |
| **Error Handling** | Typed API client throws typed errors; UI surfaces them (no silent failures); a top-level error boundary catches render errors | MUST |
| **Logging**        | See observability.md          | MUST        |
| **Secrets**        | See security.md               | MUST        |
| **Validation**     | See security.md               | MUST        |
| **DTOs/Models**    | Type names mirror contract schema names (`CardTransaction`, `Entitlement`, …); never reshape silently | MUST |

### Error Handling Pattern

```text
Attempt the API call through the typed client.
If it fails, surface a user-visible message and record diagnostic context (status, correlation id).
Translate transport/status errors into typed UI states; never swallow the original cause.
```

### Core Requirements

- **Error Handling**: typed client → typed error → explicit UI state (loading / empty / error / success).
- **DTOs**: clear naming mirroring the contract, type annotations, immutable props, no implicit shape changes.

---

## 3. Enforcement and Validation

| Standard Area      | Enforcement Level | Validation Method     | Automated |
| ------------------ | ----------------- | --------------------- | --------- |
| Language Standards | Mandatory         | ESLint + `tsc` build  | Yes       |
| Type Safety        | Mandatory         | Compile-time (`tsc -b`) | Yes     |
| Error Handling     | Mandatory         | Vitest + review       | Partial   |
| Architecture       | Mandatory         | Review                | No        |
