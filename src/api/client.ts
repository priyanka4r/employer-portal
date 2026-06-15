import { apiConfig, type ApiConfig } from '../config/env'
import {
  CapExceededError,
  NotFoundError,
  ServiceUnavailableError,
  UnauthorizedError,
  ValidationError,
} from './errors'
import type {
  CardTransaction,
  CardTransactionList,
  CreateCardTransactionRequest,
  Entitlement,
  EntitlementList,
  EntitlementUpdateRequest,
  ErrorResponse,
  FbtCapErrorDetails,
} from './types'

interface ErrorBody extends Partial<ErrorResponse> {
  details?: FbtCapErrorDetails
}

/**
 * Typed client for the Salary Packaging API. Components depend on this, never on `fetch`.
 * Maps HTTP status → typed result/error per contracts/api-client-contract.md.
 */
export class ApiClient {
  private readonly baseUrl: string
  private readonly token: string

  constructor(config: ApiConfig = apiConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '')
    this.token = config.token
  }

  async listTransactions(employeeId: string, fbtYear?: string): Promise<CardTransactionList> {
    const qs = new URLSearchParams({ employee_id: employeeId })
    if (fbtYear) qs.set('fbt_year', fbtYear)
    return this.request<CardTransactionList>('GET', `/card-transactions?${qs.toString()}`)
  }

  async createTransaction(body: CreateCardTransactionRequest): Promise<CardTransaction> {
    return this.request<CardTransaction>('POST', '/card-transactions', body)
  }

  async getEntitlement(employeeId: string): Promise<Entitlement> {
    return this.request<Entitlement>('GET', `/employee-entitlements/${encodeURIComponent(employeeId)}`)
  }

  async listEntitlements(employerId: string): Promise<EntitlementList> {
    const qs = new URLSearchParams({ employer_id: employerId })
    return this.request<EntitlementList>('GET', `/employee-entitlements?${qs.toString()}`)
  }

  async updateEntitlement(employeeId: string, patch: EntitlementUpdateRequest): Promise<Entitlement> {
    return this.request<Entitlement>(
      'PATCH',
      `/employee-entitlements/${encodeURIComponent(employeeId)}`,
      patch,
    )
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    let response: Response
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${this.token}`,
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      })
    } catch {
      // Network failure / DNS / timeout — fail safe.
      throw new ServiceUnavailableError()
    }

    if (response.ok) {
      return (await response.json()) as T
    }

    const errBody = (await response.json().catch(() => ({}))) as ErrorBody
    const message = errBody.message ?? `Request failed (${response.status}).`

    switch (response.status) {
      case 422:
        throw new CapExceededError(message, errBody.details as FbtCapErrorDetails)
      case 401:
        throw new UnauthorizedError(message)
      case 404:
        throw new NotFoundError(message)
      case 400:
        throw new ValidationError(message, errBody.field_errors ?? [])
      case 423:
        throw new ServiceUnavailableError()
      default:
        if (response.status >= 500) throw new ServiceUnavailableError()
        // Any other unexpected client error — treat as unavailable rather than guess.
        throw new ServiceUnavailableError(message)
    }
  }
}

export const apiClient = new ApiClient()
