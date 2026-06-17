import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { EmployeePicker } from './EmployeePicker'
import { entitlement } from '../test/fixtures'

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

const rosterList = (items = [
  entitlement({ employee_id: 'EMP001', full_name: 'Jordan Example' }),
  entitlement({ employee_id: 'EMP002', full_name: undefined }),
]) => ({ page: 1, page_size: 20, total_count: items.length, items })

afterEach(() => vi.restoreAllMocks())

describe('EmployeePicker', () => {
  it('AC-003: renders the roster as options and reports the selected id', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(200, rosterList())))
    const onChange = vi.fn()
    render(<EmployeePicker employerId="ORG_88421" value="EMP001" onChange={onChange} />)

    const select = await screen.findByLabelText('Employee')
    // Option falls back to id when no full_name (FR-002).
    expect(screen.getByRole('option', { name: /EMP002 — EMP002/ })).toBeTruthy()
    expect(screen.getByRole('option', { name: /Jordan Example — EMP001/ })).toBeTruthy()

    fireEvent.change(select, { target: { value: 'EMP002' } })
    expect(onChange).toHaveBeenCalledWith('EMP002')
  })

  it('AC-004: an empty roster degrades to manual entry only', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(200, rosterList([]))))
    const onChange = vi.fn()
    render(<EmployeePicker employerId="ORG_88421" value="EMP001" onChange={onChange} />)

    await waitFor(() => expect(screen.queryByLabelText('Employee')).toBeNull())
    expect(screen.getByLabelText('Employee ID')).toBeTruthy()
  })

  it('AC-004/EC-002: an unavailable roster (503) degrades to manual entry', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(503, {})))
    const onChange = vi.fn()
    render(<EmployeePicker employerId="ORG_88421" value="EMP001" onChange={onChange} />)

    await waitFor(() => expect(screen.getByLabelText('Employee ID')).toBeTruthy())
    expect(screen.queryByLabelText('Employee')).toBeNull()
  })

  it('AC-004: typing in the manual input reports the entered id', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(200, rosterList([]))))
    const onChange = vi.fn()
    render(<EmployeePicker employerId="ORG_88421" value="" onChange={onChange} />)

    const manual = await screen.findByLabelText('Employee ID')
    fireEvent.change(manual, { target: { value: 'EMP009' } })
    expect(onChange).toHaveBeenCalledWith('EMP009')
  })
})
