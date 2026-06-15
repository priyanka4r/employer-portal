/**
 * Runtime configuration for the Salary Packaging API the portal talks to.
 * Source is switchable (Prism mock or live packaging-card-api) via Vite env —
 * no code change required. The token is read from env and never logged.
 */
export interface ApiConfig {
  readonly baseUrl: string
  readonly token: string
}

export const apiConfig: ApiConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4010',
  token: import.meta.env.VITE_API_TOKEN ?? 'local-dev-token',
}
