import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { EditEntitlementsForm } from './EditEntitlementsForm'
import { entitlement } from '../test/fixtures'

describe('EditEntitlementsForm', () => {
  it('AC-007: sends only changed fields and confirms on success', async () => {
    const onSave = vi.fn().mockResolvedValue(entitlement({ packaging_status: 'suspended' }))
    render(<EditEntitlementsForm entitlement={entitlement()} onSave={onSave} />)

    fireEvent.change(screen.getByLabelText('Packaging status'), { target: { value: 'suspended' } })
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('updated'))
    expect(onSave).toHaveBeenCalledWith({ packaging_status: 'suspended' })
  })

  it('only includes toggled categories in the patch', async () => {
    const onSave = vi.fn().mockResolvedValue(entitlement())
    render(<EditEntitlementsForm entitlement={entitlement()} onSave={onSave} />)

    fireEvent.click(screen.getByLabelText(/meal_entertainment/)) // toggle off
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(onSave).toHaveBeenCalled())
    expect(onSave).toHaveBeenCalledWith({ entitlements: [{ category: 'meal_entertainment', enabled: false }] })
  })

  it('AC-008: shows an error and leaves the form on failure', async () => {
    const onSave = vi.fn().mockRejectedValue(new Error('Update failed'))
    render(<EditEntitlementsForm entitlement={entitlement()} onSave={onSave} />)

    fireEvent.change(screen.getByLabelText('Packaging status'), { target: { value: 'terminated' } })
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }))

    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('Update failed'))
  })
})
