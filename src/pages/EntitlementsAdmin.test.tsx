import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { EntitlementsAdmin } from './EntitlementsAdmin'
import { entitlement } from '../test/fixtures'

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

afterEach(() => vi.restoreAllMocks())

describe('EntitlementsAdmin', () => {
  it('AC-007: saves a changed packaging status (PATCH) and confirms', async () => {
    const fetchMock = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      if (init?.method === 'PATCH') return json(200, entitlement({ packaging_status: 'suspended' }))
      return json(200, entitlement())
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<EntitlementsAdmin />)
    await waitFor(() => expect(screen.getByLabelText('Packaging status')).toBeTruthy())

    fireEvent.change(screen.getByLabelText('Packaging status'), { target: { value: 'suspended' } })
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(screen.getByText('Entitlements updated.')).toBeTruthy())
    const patch = fetchMock.mock.calls.find(([, i]) => (i as RequestInit | undefined)?.method === 'PATCH')
    expect(JSON.parse((patch![1] as RequestInit).body as string)).toEqual({ packaging_status: 'suspended' })
  })

  it('AC-008: shows an error when the update fails', async () => {
    const fetchMock = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      if (init?.method === 'PATCH') return json(503, {})
      return json(200, entitlement())
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<EntitlementsAdmin />)
    await waitFor(() => expect(screen.getByLabelText('Packaging status')).toBeTruthy())

    fireEvent.change(screen.getByLabelText('Packaging status'), { target: { value: 'terminated' } })
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/unavailable/i))
  })
})
