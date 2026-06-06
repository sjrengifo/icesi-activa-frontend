import type { AuthState } from './slices/authSlice'
import type { NotificationsState } from './slices/notificationsSlice'

/**
 * Shape canónico del state global de Redux. Se construye desde los tipos de
 * cada slice para evitar el ciclo `slice → store/index → slice` (al usar
 * `ReturnType<typeof store.getState>` el inferidor a veces devuelve `unknown`
 * cuando se importa antes de que `store` termine de evaluarse).
 *
 * Si añades un slice nuevo, agrega su State aquí.
 */
export interface RootState {
  auth: AuthState
  notifications: NotificationsState
}
