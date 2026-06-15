# API Client Interaction Contract (Employer Portal)

The portal depends on one typed client (`src/api/client.ts`) configured with a base URL + bearer
token. Components never call `fetch`; they call these methods.

## Methods

| Method | Calls | Returns | Throws (mapped) |
|---|---|---|---|
| `listTransactions(employeeId, fbtYear?)` | `GET /card-transactions?employee_id=&fbt_year=` | `CardTransactionList` | Unauthorized/NotFound/Unavailable |
| `createTransaction(body)` | `POST /card-transactions` | `CardTransaction` (201) | CapExceeded(details)/Validation/Unauthorized/Unavailable |
| `getEntitlement(employeeId)` | `GET /employee-entitlements/{id}` | `Entitlement` | NotFound/Unauthorized/Unavailable |
| `listEntitlements(employerId)` | `GET /employee-entitlements?employer_id=` | `EntitlementList` | Unauthorized/Unavailable |
| `updateEntitlement(employeeId, patch)` | `PATCH /employee-entitlements/{id}` | `Entitlement` | Validation/NotFound/Unauthorized/Unavailable |

All requests send `Authorization: Bearer <token>` from config.

## Observable status → outcome mapping

| HTTP status | Client behaviour | UI outcome |
|---|---|---|
| `200` / `201` | return typed data | success state |
| `400 VALIDATION_ERROR` | throw `ValidationError(fieldErrors)` | inline field errors |
| `401 UNAUTHORIZED` | throw `UnauthorizedError` | "not authorised — check access" |
| `404 NOT_FOUND` | throw `NotFoundError` | not-found message |
| `422 FBT_CAP_EXCEEDED` | throw `CapExceededError(details)` | cap-exceeded message: limit/used/remaining/amount/shortfall/fbt_year |
| `423 CAP_EXCEEDED_BLOCKED` | throw `ServiceUnavailableError` (blocked) | distinct blocked/unavailable message |
| `5xx` / network / timeout | throw `ServiceUnavailableError` | distinct "cap authority unavailable — retry" |

## Flow obligations

- **Submit transaction**: `createTransaction` → on success show confirmation + refetch transactions; on `CapExceeded` show details, no success; on `ServiceUnavailable` show the distinct unavailable message.
- **Edit entitlements**: send only changed fields; on success show confirmation + refetch profile; on any error keep the displayed profile unchanged.
- **Reads**: each maps to loading→(empty|error|unavailable|success).

## Invariants

- The client reads/writes via the configured base URL only; no cap rules computed client-side.
- A refused (`422`) or failed (`5xx`/network) submit is never shown as approved.
- The bearer token is read from config and never logged or rendered.
