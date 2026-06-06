import { useEffect, type ReactNode } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  validateTokenThunk,
  selectToken,
  selectInitialized,
  markInitialized,
} from '../store/slices/authSlice'
import { Spinner } from './ui/Spinner'

interface AuthBootstrapProps {
  children: ReactNode
}

/**
 * Componente puente: al iniciar la app, si existe un token persistido por
 * redux-persist, dispara `validateTokenThunk` (GET /auth/me) para confirmar
 * que sigue siendo válido. En éxito refresca el `user`; en error limpia la
 * sesión (el thunk maneja ambos casos). Mientras dura la verificación se
 * muestra un Spinner — mismo comportamiento que el viejo AuthContext.
 */
export default function AuthBootstrap({ children }: AuthBootstrapProps) {
  const dispatch = useAppDispatch()
  const token = useAppSelector(selectToken)
  const initialized = useAppSelector(selectInitialized)

  useEffect(() => {
    if (initialized) return
    if (token) {
      dispatch(validateTokenThunk())
    } else {
      dispatch(markInitialized())
    }
  }, [dispatch, token, initialized])

  if (!initialized && token) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
        <Spinner />
      </div>
    )
  }

  return <>{children}</>
}
