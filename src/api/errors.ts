import type { FbtCapErrorDetails } from './types'

/** Base for all typed API client errors. */
export class ApiError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

/** 422 — the transaction would exceed the ATO cap. Carries the detail block. */
export class CapExceededError extends ApiError {
  readonly details: FbtCapErrorDetails
  constructor(message: string, details: FbtCapErrorDetails) {
    super('FBT_CAP_EXCEEDED', message)
    this.name = 'CapExceededError'
    this.details = details
  }
}

/** 401 — missing/invalid access token. */
export class UnauthorizedError extends ApiError {
  constructor(message = 'Not authorised — please check your access.') {
    super('UNAUTHORIZED', message)
    this.name = 'UnauthorizedError'
  }
}

/** 404 — the requested resource does not exist. */
export class NotFoundError extends ApiError {
  constructor(message = 'Not found.') {
    super('NOT_FOUND', message)
    this.name = 'NotFoundError'
  }
}

/** 400 — request failed validation. */
export class ValidationError extends ApiError {
  readonly fieldErrors: Array<{ field: string; message: string }>
  constructor(message: string, fieldErrors: Array<{ field: string; message: string }> = []) {
    super('VALIDATION_ERROR', message)
    this.name = 'ValidationError'
    this.fieldErrors = fieldErrors
  }
}

/**
 * 423 / 5xx / network / timeout — the cap authority could not give an authoritative
 * decision. Surfaced distinctly from ordinary errors and never as success.
 */
export class ServiceUnavailableError extends ApiError {
  constructor(message = 'The cap authority is currently unavailable. Please retry shortly.') {
    super('FBT_ENGINE_UNAVAILABLE', message)
    this.name = 'ServiceUnavailableError'
  }
}
