import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  loginThunk,
  logout as logoutAction,
  selectUser,
  selectToken,
} from '../store/slices/authSlice'
import { queryClient } from '../lib/queryClient'

/**
 * Hook de compatibilidad. Mantiene la misma firma pública que tenía el
 * antiguo `AuthContext` (user, token, login, logout, hasRole, isAdmin,
 * isTrainer, isAuth) pero leyendo y escribiendo del store de Redux.
 *
 * El archivo se mantiene en `src/context/AuthContext.jsx` para no romper
 * los 24+ archivos que ya importan `useAuth` desde esta ruta.
 */
export function useAuth() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)
  const token = useAppSelector(selectToken)

  const login = useCallback(
    (email: string, password: string) => dispatch(loginThunk({ email, password })).unwrap(),
    [dispatch],
  )

  const logout = useCallback(() => {
    dispatch(logoutAction())
    // Limpia toda la caché de TanStack Query para evitar que el siguiente
    // login vea datos del usuario anterior (mensajes, recomendaciones, etc.).
    queryClient.clear()
  }, [dispatch])

  const hasRole = useCallback(
    (role: string) => Boolean(user?.roles?.includes(role)),
    [user],
  )

  const isAdmin = useCallback(() => hasRole('ROLE_ADMIN'), [hasRole])
  const isTrainer = useCallback(
    () => hasRole('ROLE_TRAINER') || hasRole('ROLE_ADMIN'),
    [hasRole],
  )

  return {
    user,
    token,
    login,
    logout,
    hasRole,
    isAdmin,
    isTrainer,
    isAuth: !!token,
  }
}
