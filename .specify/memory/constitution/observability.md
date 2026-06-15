<!--
SYNC IMPACT REPORT
File updated: observability.md
Version change: 1.0.0 (initial ratification)
Ratification: 2026-06-15
Modified principles: initial authoring (all placeholders filled), framed for a browser SPA
Added/Removed sections: none (template structure preserved)
Templates requiring updates: ✅ reviewed, no changes needed
Impact: depends on core.md; tracing/metrics largely N/A for a static client
-->

# Constitution Observability Standards

<!--
Section: observability
Priority: high
Applies to: this browser SPA (server-side tracing/metrics live in the API/engine repos)
Dependencies: [core]
Version: 1.0.0
Last Updated: 2026-06-15
Project: employer-portal
-->

## 1. Logging Standards

### Mandatory Log Fields

| Field | Description |
|---|---|
| `event` | Short event name (e.g. `api_error`, `submit_failed`) |
| `endpoint` | The API path involved |
| `status` | HTTP status (when applicable) |
| `correlation_id` | Echoed from the API response header when present |

### Optional Context Fields

| Field | Description |
|---|---|
| `employee_id` / `employer_id` | Identifier in context (never log full PII payloads) |
| `category` / `fbt_year` | Useful for diagnosing cap interactions |

### Error-Specific Fields

| Field | Description |
|---|---|
| `error_code` | The API `error_code` (e.g. `FBT_CAP_EXCEEDED`, `FBT_ENGINE_UNAVAILABLE`) |
| `message` | The user-safe message shown in the UI |

### Logging Patterns

| Pattern | Requirement |
|---|---|
| Browser console | Use `console.error`/`console.warn` for failures during development |
| User-facing surface | Every logged error has a corresponding visible UI state |

### Logging Prohibitions

- MUST NOT log the bearer token or full sensitive payloads.
- MUST NOT log to remote sinks without an explicit, configured opt-in.

---

## 2. Log Implementation Standards

| Requirement            | Description                    | Priority |
| ---------------------- | ------------------------------ | -------- |
| **Structured Format**  | Log objects (not string concatenation) for error context | SHOULD |
| Correlation ID         | Capture and surface the API `x-correlation-id` when present | SHOULD |
| Consistent Fields      | Use the field names in §1 | MUST |
| **Environment Config** | Verbose in dev, quiet in production builds | MUST |
| Test Environment       | Tests assert on UI, not console output; console quiet | MUST |
| Production Environment | Browser console only unless a monitoring sink is configured | MUST |
| Log Levels             | `error` for failures, `warn` for degraded, `info` sparingly | MUST |
| **Log Sampling**       | n/a (low client volume) | SHOULD |

---

## 3. Metrics Standards

### Metric Categories

Client-side metrics are out of scope for this demo. If added later, prefer Web Vitals
(LCP, INP, CLS) via a configured analytics sink — never bespoke PII metrics.

### Metric Requirements

| Requirement           | Description                        | Priority |
| --------------------- | ---------------------------------- | -------- |
| **Consistent Naming** | If added, use Web Vitals names | SHOULD |
| **Appropriate Tags**  | No PII in metric tags | MUST |
| **Thresholds**        | Defer until a sink exists | COULD |
| Cardinality Control   | No high-cardinality client tags | MUST |
| **Unit Consistency**  | Web Vitals standard units | SHOULD |

## 4. Distributed Tracing Standards

End-to-end tracing is owned by the API/engine. The portal's only obligation is to **propagate
and surface** the correlation id.

| Requirement           | Description                     | Priority |
| --------------------- | ------------------------------- | -------- |
| **Trace Propagation** | Forward/echo `x-correlation-id` where the API supports it | SHOULD |
| **Span Creation**     | n/a client-side | COULD |
| Span Attributes       | n/a | COULD |
| **Sampling Strategy** | n/a | COULD |
| Sampling Rate         | n/a | COULD |
| **Error Tracking**    | Capture API `error_code` + correlation id on failures | MUST |
| Trace Completeness    | Defer to server-side | SHOULD |

### Tracing Best Practices

| Practice             | Requirement                       | Priority |
| -------------------- | --------------------------------- | -------- |
| Semantic Conventions | Use the API's correlation header name | SHOULD |
| Context Enrichment   | Include endpoint + status in error context | SHOULD |
| Performance Impact   | No blocking instrumentation on the render path | MUST |
| Trace Analysis       | Performed in the backend repos | SHOULD |
