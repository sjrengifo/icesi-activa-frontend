import PropTypes from 'prop-types'
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  validateTokenThunk,
  selectToken,
  selectInitialized,
  markInitialized,
} from '../store/slices/authSlice'
import { Spinner } from './ui/Spinner'

/**
 * Componente puente: al iniciar la app, si existe un token persistido por
 * redux-persist, dispara `validateTokenThunk` (GET /auth/me) para confirmar
 * que sigue siendo válido. En éxito refresca el `user`; en error limpia la
 * sesión (el thunk maneja ambos casos). Mientras dura la verificación se
 * muestra un Spinner — mismo comportamiento que el viejo AuthContext.
 */
export default function AuthBootstrap({ children }) {
  const dispatch = useDispatch()
  const token = useSelector(selectToken)
  const initialized = useSelector(selectInitialized)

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

  return children
}

AuthBootstrap.propTypes = {
  children: PropTypes.node.isRequired,
}
