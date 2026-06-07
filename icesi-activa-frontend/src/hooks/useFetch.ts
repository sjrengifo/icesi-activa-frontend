import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { DependencyList } from 'react'

export interface UseFetchResult<T> {
  data: T | null
  loading: boolean
  error: Error | null
  refetch: () => void
  setData: (next: T | null) => void
}

/**
 * Adaptador de compatibilidad sobre TanStack Query.
 *
 * Antes era un hook propio con `useState + useEffect + AbortController`.
 * Hoy delega en `useQuery` para ganar caché compartida entre componentes,
 * dedupe de peticiones concurrentes y refetch en background — todo sin que
 * los 32 consumidores tengan que cambiar su firma.
 *
 * La `queryKey` se deriva de las `deps` que el caller ya provee. El primer
 * elemento `__useFetch__` aísla este namespace de los hooks tipados que
 * viven en `src/api/queries/*`.
 *
 * Reservas conocidas:
 * - Si `fetchFn` es una closure que cambia identidad en cada render, la key
 *   no captura ese cambio (solo `deps` lo hace). Es responsabilidad del
 *   caller pasar deps que reflejen los parámetros reales — patrón ya usado
 *   por todos los consumidores actuales.
 * - `setData` ahora escribe en la caché vía `setQueryData`. Si el componente
 *   solo quería un setter local, este cambio es transparente porque la
 *   próxima invalidación re-fija el valor del servidor.
 */
export function useFetch<T>(
  fetchFn: () => Promise<T>,
  deps: DependencyList = [],
): UseFetchResult<T> {
  const qc = useQueryClient()

  const queryKey: unknown[] = ['__useFetch__', ...deps]

  const q = useQuery<T, Error>({
    queryKey,
    queryFn: fetchFn,
  })

  return {
    data: q.data ?? null,
    loading: q.isPending,
    error: q.error ?? null,
    refetch: () => { void q.refetch() },
    setData: (next) => { qc.setQueryData(queryKey, next) },
  }
}
