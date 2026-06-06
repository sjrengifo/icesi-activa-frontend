import {
  useState, useEffect, useCallback,
  type DependencyList, type Dispatch, type SetStateAction,
} from 'react'

export interface UseFetchResult<T> {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => void
  setData: Dispatch<SetStateAction<T | null>>
}

/**
 * Hook genérico de fetching contra una promesa.
 * - `fetchFn`: función async que retorna T.
 * - `deps`: dependencias adicionales para refetch; si cambian, vuelve a llamar.
 * - `refetch()`: dispara una nueva ejecución sin esperar a cambios en deps.
 *
 * Gestiona estados loading/error y aborta en cleanup vía AbortController.
 */
export function useFetch<T>(
  fetchFn: () => Promise<T>,
  deps: DependencyList = [],
): UseFetchResult<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const refetch = useCallback(() => setRefreshKey((k) => k + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    fetchFn()
      .then((result) => { if (!controller.signal.aborted) setData(result) })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err : new Error(String(err)))
        }
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, refreshKey])

  return { data, loading, error, refetch, setData }
}
