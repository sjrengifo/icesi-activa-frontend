import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  loginThunk,
  logout as logoutAction,
  selectUser,
  selectToken,
} from '../store/slices/authSlice'

/**
 * Hook de compatibilidad. Mantiene la misma firma pública que tenía el
 * antiguo `AuthContext` (user, token, login, logout, hasRole, isAdmin,
 * isTrainer, isAuth) pero leyendo y escribiendo del store de Redux.
 *
 * El archivo se mantiene en `src/context/AuthContext.jsx` para no romper
 * los 24+ archivos que ya importan `useAuth` desde esta ruta.
 */
export function useAuth() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const token = useSelector(selectToken)

  const login = useCallback(
    (email, password) => dispatch(loginThunk({ email, password })).unwrap(),
    [dispatch],
  )

  const logout = useCallback(() => {
    dispatch(logoutAction())
  }, [dispatch])

  const hasRole = useCallback(
    (role) => Boolean(user?.roles?.includes(role)),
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
