import { useId, type DependencyList } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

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
 * Cada call-site recibe un slot de caché exclusivo gracias a `useId`,
 * que es estable por instancia del hook entre renders. Esto evita el bug
 * en el que dos llamadas a `useFetch` con `deps` idénticas (o vacías)
 * compartían `queryKey` y "robaban" datos entre sí — por ejemplo, en
 * HomePage cuatro fetches sin deps colapsaban en un único slot y solo
 * uno fetcheaba realmente, mientras los otros tres recibían su dato.
 *
 * Trade-off consciente: este adaptador NO comparte caché entre componentes
 * que casualmente fetcheen lo mismo. Para datos verdaderamente compartidos
 * (con dedupe e invalidación cruzada) están los hooks tipados en
 * `src/api/queries/*.ts`. Este adaptador existe para mantener la firma
 * pública del viejo `useFetch` y migrar páginas a TanStack sin tocar los
 * 50+ consumidores de un golpe.
 *
 * Las `deps` que el caller ya pasa siguen siendo parte de la `queryKey`,
 * así que cambiar `[id]` u otros valores sigue disparando refetch como
 * antes.
 */
export function useFetch<T>(
  fetchFn: () => Promise<T>,
  deps: DependencyList = [],
): UseFetchResult<T> {
  const qc = useQueryClient()
  const instanceId = useId()
  const queryKey: unknown[] = ['__useFetch__', instanceId, ...deps]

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
