import { describe, it, expect, vi, afterEach } from 'vitest'
import { ApiClient } from './client'
import {
  CapExceededError,
  NotFoundError,
  ServiceUnavailableError,
  UnauthorizedError,
  ValidationError,
} from './errors'

const config = { baseUrl: 'http://api.test', token: 'tok' }

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

afterEach(() => vi.restoreAllMocks())

describe('ApiClient — success', () => {
  it('lists transactions and sends a bearer token', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(json(200, { page: 1, page_size: 20, total_count: 0, items: [] }))
    vi.stubGlobal('fetch', fetchMock)

    const client = new ApiClient(config)
    const result = await client.listTransactions('EMP001', '2026-27')

    expect(result.total_count).toBe(0)
    const [url, init] = fetchMock.mock.calls[0]
    expect(String(url)).toContain('/card-transactions?employee_id=EMP001&fbt_year=2026-27')
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok')
  })

  it('creates a transaction (201) and sends only changed entitlement fields on patch', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(201, { transaction_id: 'txn_1', status: 'approved' }))
      .mockResolvedValueOnce(json(200, { employee_id: 'EMP001', packaging_status: 'suspended' }))
    vi.stubGlobal('fetch', fetchMock)

    const client = new ApiClient(config)
    await client.createTransaction({
      employee_id: 'EMP001',
      card_id: 'c1',
      amount: 10,
      currency: 'AUD',
      category: 'everyday_living',
      transaction_date: '2026-09-15T10:30:00Z',
      fbt_year: '2026-27',
    })
    await client.updateEntitlement('EMP001', { packaging_status: 'suspended' })

    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({ packaging_status: 'suspended' })
  })
})

describe('ApiClient — status → typed error mapping', () => {
  const run = async (status: number, body: unknown): Promise<unknown> => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json(status, body)))
    const client = new ApiClient(config)
    return client
      .createTransaction({
        employee_id: 'EMP001',
        card_id: 'c1',
        amount: 9999,
        currency: 'AUD',
        category: 'meal_entertainment',
        transaction_date: '2026-09-15T10:30:00Z',
        fbt_year: '2026-27',
      })
      .catch((e: unknown) => e)
  }

  it('422 → CapExceededError with details preserved', async () => {
    const details = {
      employee_id: 'EMP001',
      category: 'meal_entertainment',
      cap_limit: 2650,
      cap_used: 0,
      cap_remaining: 2650,
      transaction_amount: 9999,
      shortfall: 7349,
      fbt_year: '2026-27',
    }
    const err = await run(422, { error_code: 'FBT_CAP_EXCEEDED', message: 'exceeds', details })
    expect(err).toBeInstanceOf(CapExceededError)
    expect((err as CapExceededError).details.shortfall).toBe(7349)
  })

  it('401 → UnauthorizedError', async () => {
    expect(await run(401, { error_code: 'UNAUTHORIZED' })).toBeInstanceOf(UnauthorizedError)
  })

  it('404 → NotFoundError', async () => {
    expect(await run(404, { error_code: 'NOT_FOUND' })).toBeInstanceOf(NotFoundError)
  })

  it('400 → ValidationError', async () => {
    expect(await run(400, { error_code: 'VALIDATION_ERROR' })).toBeInstanceOf(ValidationError)
  })

  it('503 → ServiceUnavailableError', async () => {
    expect(await run(503, {})).toBeInstanceOf(ServiceUnavailableError)
  })

  it('network failure → ServiceUnavailableError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')))
    const client = new ApiClient(config)
    await expect(client.listTransactions('EMP001')).rejects.toBeInstanceOf(ServiceUnavailableError)
  })
})
