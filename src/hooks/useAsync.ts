import { useCallback, useEffect, useState } from 'react'
import { ServiceUnavailableError } from '../api/errors'

export type AsyncStatus = 'loading' | 'error' | 'unavailable' | 'success'

export interface AsyncState<T> {
  status: AsyncStatus
  data?: T
  error?: Error
  reload: () => void
}

/**
 * Runs a (memoised) async fetcher and exposes one of four explicit states. A
 * ServiceUnavailableError maps to the distinct `unavailable` status, kept separate
 * from ordinary `error`. State is only set from async callbacks (and the
 * event-handler `reload`), never synchronously inside the effect.
 *
 * `fn` must be stable (wrap it in `useCallback` at the call site).
 */
export function useAsync<T>(fn: () => Promise<T>): AsyncState<T> {
  const [tick, setTick] = useState(0)
  const [state, setState] = useState<{ status: AsyncStatus; data?: T; error?: Error }>({
    status: 'loading',
  })

  const reload = useCallback(() => {
    // Preserve prior data during a background refetch so the view (and any
    // success confirmation) isn't unmounted mid-flight.
    setState((s) => ({ status: 'loading', data: s.data }))
    setTick((t) => t + 1)
  }, [])

  useEffect(() => {
    let active = true
    fn().then(
      (data) => {
        if (active) setState({ status: 'success', data })
      },
      (err: unknown) => {
        if (!active) return
        const error = err instanceof Error ? err : new Error(String(err))
        setState({
          status: err instanceof ServiceUnavailableError ? 'unavailable' : 'error',
          error,
        })
      },
    )
    return () => {
      active = false
    }
  }, [fn, tick])

  return { status: state.status, data: state.data, error: state.error, reload }
}
