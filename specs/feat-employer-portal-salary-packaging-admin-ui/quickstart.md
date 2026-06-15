# Quickstart: Employer Portal

## §config — choose a data source

```bash
cd employer-portal
cp .env.example .env
# .env:
#   VITE_API_BASE_URL=http://localhost:4010   # Prism mock OR live packaging-card-api
#   VITE_API_TOKEN=local-dev-token
npm install
npm run dev        # Vite dev server (default http://localhost:5173)
```

- **Against the Prism mock**: run the mock from `bb-salary-packaging-specs` (`npm run mock`, :4010) and point `VITE_API_BASE_URL` at it — the portal works with no real backend (pain-point #1).
- **Against the live service**: run `packaging-card-api` (:4010, which calls the engine on :4000) and point at it.

## Scenarios

### §dashboard (AC-001, AC-002, EC-001)
Open the portal for employee `EMP001`. Expect: a transactions list (or an empty state), an
entitlements panel, and a balance summary — each showing a loading state first. Figures show in
AUD; FBT year as `YYYY-YY`.

### §submit (AC-003, EC-004)
Submit a small everyday-living transaction within cap → success confirmation with the approved
transaction; the list refreshes with the new entry. An amount exactly equal to remaining cap is
accepted and the balance shows the cap fully used.

### §submit-over (AC-004)
Submit an amount beyond remaining cap → a cap-exceeded message showing cap limit, used, remaining,
transaction amount, shortfall, and FBT year. No success shown.

### §submit-invalid (AC-005)
Leave a required field blank or enter amount ≤ 0 → inline validation messages; nothing is submitted.

### §down (AC-006, FR-009)
Stop the API (or point at an unreachable URL) and submit → a distinct "cap authority unavailable —
please retry" message (not a generic error, not a success).

### §edit (AC-007)
Change packaging status and/or toggle a category, save → only changed fields are sent; success
confirmation; the refreshed profile is shown.

### §edit-fail (AC-008)
Force the update to fail (unreachable/again) → a clear error; the displayed profile is unchanged.

## Automated verification

```bash
cd employer-portal
npm run build      # tsc -b && vite build (type-check + bundle)
npm run lint       # eslint
npm test           # vitest (jsdom) — API client mocked; no live service
```

All green expected. Tests stub `fetch`/the client; the dev/demo above is the manual walk-through.
