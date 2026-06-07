import { useQuery } from '@tanstack/react-query'
import * as authApi from '../auth'
import { qk } from './keys'

/**
 * Datos del usuario autenticado. Útil cuando una vista necesita refrescar
 * `/auth/me` sin involucrar Redux. El `AuthBootstrap` sigue siendo la
 * fuente de verdad inicial; este hook permite revalidar en background.
 */
export const useMeQuery = (enabled = true) =>
  useQuery({
    queryKey: qk.auth.me(),
    queryFn: authApi.getMe,
    enabled,
  })
