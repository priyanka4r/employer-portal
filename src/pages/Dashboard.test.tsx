import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { Dashboard } from './Dashboard'
import { txn, entitlement } from '../test/fixtures'

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const list = (items = [txn()]) => ({ page: 1, page_size: 20, total_count: items.length, items })

afterEach(() => vi.restoreAllMocks())

describe('Dashboard', () => {
  it('AC-001/AC-002: loads transactions and entitlements', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL) => {
        const u = String(url)
        if (u.includes('/employee-entitlements/')) return json(200, entitlement())
        if (u.includes('/card-transactions')) return json(200, list())
        return json(404, {})
      }),
    )
    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText('active')).toBeTruthy()) // entitlement status
    expect(screen.getAllByText('$200.00').length).toBeGreaterThan(0) // transaction amount
  })

  it('EC-001: shows the empty state when there are no transactions', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL) => {
        const u = String(url)
        if (u.includes('/employee-entitlements/')) return json(200, entitlement())
        return json(200, list([]))
      }),
    )
    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText(/No transactions yet/)).toBeTruthy())
  })

  it('AC-003: submitting within cap shows approval and refetches', async () => {
    const fetchMock = vi.fn(async (url: string | URL, init?: RequestInit) => {
      const u = String(url)
      if (u.includes('/employee-entitlements/')) return json(200, entitlement())
      if (u.includes('/card-transactions') && init?.method === 'POST') {
        return json(201, txn({ transaction_id: 'txn_new', running_cap_used: 400, cap_remaining: 8610 }))
      }
      return json(200, list())
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<Dashboard />)
    await waitFor(() => expect(screen.getByText('active')).toBeTruthy())

    fireEvent.change(screen.getByLabelText('Amount (AUD)'), { target: { value: '200' } })
    fireEvent.click(screen.getByRole('button', { name: /submit transaction/i }))

    await waitFor(() => expect(screen.getByText(/Approved txn_new/)).toBeTruthy())
    const postCalls = fetchMock.mock.calls.filter(
      ([u, i]) => String(u).includes('/card-transactions') && (i as RequestInit | undefined)?.method === 'POST',
    )
    expect(postCalls.length).toBe(1)
  })

  it('AC-001/AC-005: shows the employee name header and per-category cap-usage bars', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL) => {
        const u = String(url)
        if (u.includes('/employee-entitlements/')) return json(200, entitlement())
        if (u.includes('/card-transactions')) return json(200, list())
        return json(404, {})
      }),
    )
    render(<Dashboard />)
    // Name header (full_name from the fixture) + the raw id alongside it.
    await waitFor(() => expect(screen.getByText('Jordan Example')).toBeTruthy())
    expect(screen.getByText(/EMP001 · Example PBI/)).toBeTruthy()
    // One cap-usage bar per entitlement category (fixture has two).
    expect(screen.getAllByRole('progressbar').length).toBe(2)
  })

  it('AC-006: transactions panel shows the distinct unavailable message on 503', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string | URL) => {
        const u = String(url)
        if (u.includes('/employee-entitlements/')) return json(200, entitlement())
        return json(503, {})
      }),
    )
    render(<Dashboard />)
    await waitFor(() =>
      expect(screen.getAllByText(/unavailable/i).length).toBeGreaterThan(0),
    )
  })
})
