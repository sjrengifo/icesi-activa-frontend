import PropTypes from 'prop-types'
import { createContext, useContext, useState, useEffect } from 'react'
import * as authApi from '../api/auth'
import { Spinner } from '../components/ui/Spinner'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const [token, setToken] = useState(() => localStorage.getItem('token'))

  // true mientras verificamos si el token guardado sigue siendo válido
  const [initializing, setInitializing] = useState(!!localStorage.getItem('token'))

  // Valida el token guardado al iniciar la app. Si expiró (401), hace logout.
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    authApi.getMe()
      .catch(() => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setToken(null)
        setUser(null)
      })
      .finally(() => setInitializing(false))
  }, [])

  const login = async (email, password) => {
    const data = await authApi.login(email, password)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data))
    setToken(data.token)
    setUser(data)
    return data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  const hasRole = (role) => {
    if (!user?.roles) return false
    return user.roles.includes(role)
  }

  const isAdmin = () => hasRole('ROLE_ADMIN')
  const isTrainer = () => hasRole('ROLE_TRAINER') || hasRole('ROLE_ADMIN')

  if (initializing) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--bg)' }}>
        <Spinner />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, hasRole, isAdmin, isTrainer, isAuth: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
