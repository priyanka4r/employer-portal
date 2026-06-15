<!--
SYNC IMPACT REPORT
File updated: security.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled), framed for a browser SPA
Added/Removed sections: none (template structure preserved)
Templates requiring updates: ✅ reviewed, no changes needed
Impact: depends on core.md; the API/engine remain the security authority
-->

# Constitution Security Standards

<!--
Section: security
Priority: critical
Applies to: all projects (this is a browser SPA — the API/engine are the server-side authority)
Dependencies: [core]
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. Core Security Principles

| Principle              | Requirement                 | Priority |
| ---------------------- | --------------------------- | -------- |
| **Least Privilege**    | The client requests only the data a view needs and sends only the configured token | MUST |
| **Zero Trust**         | Client-side checks are UX only; the API/engine enforce all cap and entitlement rules | MUST |
| **Defense in Depth**   | Validate inputs before submit AND rely on API validation; never assume one suffices | MUST |
| **Fail Secure**        | On any API error, show an error state — never render stale/guessed data as authoritative | MUST |
| **Complete Mediation** | All data access flows through the typed API client (the single mediated boundary) | MUST |

---

## 2. Authentication & Authorization

| Security Control      | Requirement                   | Priority |
| --------------------- | ----------------------------- | -------- |
| **Authentication**    | Bearer token attached to every API request by the client | MUST |
| Multi-Factor Auth     | n/a in-app (handled by the identity provider that issues the token) | COULD |
| Token Management      | Token sourced from Vite env / runtime config; held in memory; never committed | MUST |
| Session Expiration    | On `401`, surface a re-authenticate prompt; don't retry blindly | MUST |
| **Authorization**     | Enforced server-side by the API/engine; the portal does not make authz decisions | MUST |
| RBAC Implementation   | n/a client-side | COULD |
| Permission Boundaries | UI may hide actions, but the API is the enforcement point | MUST |
| Token Rotation        | Defer to the identity provider; the portal just uses the current token | SHOULD |

---

## 3. Data Protection

| Protection Type           | Requirement                          | Priority |
| ------------------------- | ------------------------------------ | -------- |
| **Encryption at Rest**    | The portal stores no packaging data at rest | MUST |
| **Encryption in Transit** | HTTPS for all API calls in non-local environments | MUST |
| **PII Handling**          | Employee/transaction data shown only in-view; never persisted to localStorage/cookies | MUST |
| Data Minimization         | Fetch only what a view displays | MUST |
| **Data Classification**   | Treat employee + transaction data as sensitive | MUST |
| Data Retention            | None client-side (no persistence) | MUST |
| Secure Deletion           | n/a (nothing persisted) | MUST |
| **Key Management**        | No keys in the client (see §5) | MUST |

---

## 4. Input Validation & Output Sanitization

| Security Control         | Requirement                       | Priority |
| ------------------------ | --------------------------------- | -------- |
| **Input Validation**     | Validate form fields before submit (required fields, amount > 0, FBT year format) | MUST |
| SQL Injection Prevention | n/a (no DB; API parameterises) | COULD |
| XSS Prevention           | Rely on React's default escaping; never inject raw API data as HTML | MUST |
| Command Injection        | n/a | COULD |
| **Output Encoding**      | React JSX escaping; no `dangerouslySetInnerHTML` with untrusted data | MUST |
| CSP Headers              | Set a reasonable Content-Security-Policy at the static host when deployed | SHOULD |
| Path Traversal           | n/a | COULD |
| **Type Validation**      | Responses typed to contract schemas; handle missing/extra fields defensively | MUST |

---

## 5. Secret Management

| Secret Type              | Requirement                   | Priority |
| ------------------------ | ----------------------------- | -------- |
| **API Keys**             | None embedded; the bearer token is injected via env at build/runtime | MUST |
| **Database Credentials** | n/a (no DB) | MUST |
| **Encryption Keys**      | None in the client | MUST |
| **JWT Secrets**          | Never in the client — the portal holds only a token, never a signing secret | MUST |
| **Secret Rotation**      | Defer to the identity provider | SHOULD |
| Environment Separation   | Separate base URL/token per environment via `.env` files (git-ignored) | MUST |

### Secret Prohibitions

- MUST NOT commit tokens or `.env` files containing real values.
- MUST NOT log the bearer token or embed it in source.
- MUST NOT bundle any signing secret or private key into the client.

---

## 6. Security Logging & Monitoring

The portal has no server logs; "logging" means surfacing failures to the user and the browser console (see observability.md).

| Event Type                 | Logging Requirement              | Priority |
| -------------------------- | -------------------------------- | -------- |
| **Authentication Events**  | Surface `401` as a clear re-auth message | MUST |
| Failed Login Attempts      | n/a (auth handled upstream) | COULD |
| **Authorization Failures** | Surface `403` clearly | MUST |
| Privilege Escalation       | n/a client-side | COULD |
| **Data Access**            | The API/engine own access audit | MUST |
| Privileged Operations      | n/a client-side | COULD |
| **Security Events**        | Surface unexpected API errors; never fail silently | MUST |
| Anomaly Detection          | n/a client-side | COULD |

---

## 7. Secure Coding Practices

| Practice Area            | Requirement                         | Priority |
| ------------------------ | ----------------------------------- | -------- |
| **Dependency Scanning**  | `npm audit` in CI; address high/critical advisories | MUST |
| **Code Scanning**        | ESLint (incl. security-relevant rules) in CI | MUST |
| **Threat Modeling**      | Lightweight: the trust boundary is the API; the client is untrusted | SHOULD |
| **Security Code Review** | Review token handling + any HTML injection points | MUST |
