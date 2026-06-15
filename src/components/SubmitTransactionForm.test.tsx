import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SubmitTransactionForm } from './SubmitTransactionForm'
import { CapExceededError, ServiceUnavailableError } from '../api/errors'
import { txn } from '../test/fixtures'

const setup = (onSubmit: ReturnType<typeof vi.fn>) =>
  render(
    <SubmitTransactionForm defaultEmployeeId="EMP001" defaultFbtYear="2026-27" onSubmit={onSubmit} />,
  )

const fillAmount = (value: string) =>
  fireEvent.change(screen.getByLabelText('Amount (AUD)'), { target: { value } })

describe('SubmitTransactionForm', () => {
  it('AC-005: blocks submit and shows inline error when amount is not > 0', async () => {
    const onSubmit = vi.fn()
    setup(onSubmit)
    fillAmount('0')
    fireEvent.click(screen.getByRole('button', { name: /submit transaction/i }))
    expect(screen.getByRole('alert').textContent).toContain('greater than zero')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('AC-003: shows approval confirmation on success', async () => {
    const onSubmit = vi.fn().mockResolvedValue(txn({ transaction_id: 'txn_ok', running_cap_used: 200, cap_remaining: 8810 }))
    setup(onSubmit)
    fillAmount('200')
    fireEvent.click(screen.getByRole('button', { name: /submit transaction/i }))
    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Approved txn_ok'))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('AC-004: shows cap-exceeded detail and no success', async () => {
    const err = new CapExceededError('exceeds', {
      employee_id: 'EMP001',
      category: 'meal_entertainment',
      cap_limit: 2650,
      cap_used: 2600,
      cap_remaining: 50,
      transaction_amount: 200,
      shortfall: 150,
      fbt_year: '2026-27',
    })
    const onSubmit = vi.fn().mockRejectedValue(err)
    setup(onSubmit)
    fillAmount('200')
    fireEvent.click(screen.getByRole('button', { name: /submit transaction/i }))
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Cap exceeded'))
    expect(screen.getByRole('alert').textContent).toContain('$150.00') // shortfall
    expect(screen.queryByText(/Approved/)).toBeNull()
  })

  it('AC-006: shows the distinct unavailable message', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new ServiceUnavailableError())
    setup(onSubmit)
    fillAmount('200')
    fireEvent.click(screen.getByRole('button', { name: /submit transaction/i }))
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('unavailable'))
  })
})
