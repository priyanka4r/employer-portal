import type { ReactNode } from 'react'
import type { AsyncStatus } from '../hooks/useAsync'

interface StatePanelProps {
  status: AsyncStatus
  error?: Error
  isEmpty?: boolean
  emptyLabel?: string
  loadingLabel?: string
  onRetry?: () => void
  children: ReactNode
}

/**
 * Renders exactly one of the four async view states: loading, empty, error,
 * unavailable (distinct), or the success children. Never fails silently.
 */
export function StatePanel({
  status,
  error,
  isEmpty = false,
  emptyLabel = 'Nothing to show yet.',
  loadingLabel = 'Loading…',
  onRetry,
  children,
}: StatePanelProps) {
  if (status === 'loading') {
    return (
      <p role="status" aria-live="polite">
        {loadingLabel}
      </p>
    )
  }

  if (status === 'unavailable') {
    return (
      <div role="alert" aria-live="assertive">
        <p className="msg-unavailable">
          {error?.message ?? 'The cap authority is currently unavailable. Please retry shortly.'}
        </p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div role="alert" aria-live="assertive">
        <p className="msg-error">{error?.message ?? 'Something went wrong.'}</p>
        {onRetry && (
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            Retry
          </button>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return (
      <p role="status" aria-live="polite">
        {emptyLabel}
      </p>
    )
  }

  return <>{children}</>
}
