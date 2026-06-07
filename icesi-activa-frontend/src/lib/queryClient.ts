import { QueryClient } from '@tanstack/react-query'

/**
 * Cliente único de TanStack Query para toda la app.
 *
 * Se exporta también como singleton (no solo vía Provider) para que
 * `SocketBridge`, `AuthContext.logout` y cualquier código fuera del árbol
 * React puedan invalidar/limpiar la caché sin hooks.
 *
 * Defaults pensados para una app interna con datos de lectura intensiva:
 * - `staleTime: 30s` evita refetch agresivo en navegación rápida.
 * - `gcTime: 5min` libera memoria de queries sin observers.
 * - `retry: 1` un único reintento ante fallos transitorios.
 * - `refetchOnWindowFocus: false` evita refetchs al alt-tab; las páginas
 *   que sí lo quieran pueden activarlo por-query.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})
