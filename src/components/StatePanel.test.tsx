import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { StatePanel } from './StatePanel'
import { ServiceUnavailableError } from '../api/errors'

describe('StatePanel', () => {
  it('shows a loading state', () => {
    render(
      <StatePanel status="loading">
        <div>content</div>
      </StatePanel>,
    )
    expect(screen.getByRole('status').textContent).toContain('Loading')
  })

  it('shows the distinct unavailable message and retries', () => {
    const onRetry = vi.fn()
    render(
      <StatePanel status="unavailable" error={new ServiceUnavailableError()} onRetry={onRetry}>
        <div>content</div>
      </StatePanel>,
    )
    expect(screen.getByRole('alert').textContent).toContain('unavailable')
    fireEvent.click(screen.getByRole('button', { name: /retry/i }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('shows an error message distinct from unavailable', () => {
    render(
      <StatePanel status="error" error={new Error('Boom')}>
        <div>content</div>
      </StatePanel>,
    )
    expect(screen.getByRole('alert').textContent).toContain('Boom')
  })

  it('shows the empty state on success when empty', () => {
    render(
      <StatePanel status="success" isEmpty emptyLabel="No transactions yet">
        <div>content</div>
      </StatePanel>,
    )
    expect(screen.getByText('No transactions yet')).toBeTruthy()
    expect(screen.queryByText('content')).toBeNull()
  })

  it('renders children on success', () => {
    render(
      <StatePanel status="success">
        <div>content</div>
      </StatePanel>,
    )
    expect(screen.getByText('content')).toBeTruthy()
  })
})
