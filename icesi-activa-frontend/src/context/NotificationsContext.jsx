import PropTypes from 'prop-types'
import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { createStompClient } from '../api/socket'

const NotificationsContext = createContext(null)

const TOAST_TTL_MS = 5000

export function NotificationsProvider({ children }) {
  const { isAuth, token } = useAuth()

  const [unreadDelta, setUnreadDelta] = useState(0)
  const [lastNotification, setLastNotification] = useState(null)
  const [toasts, setToasts] = useState([])
  const clientRef = useRef(null)

  useEffect(() => {
    if (!isAuth || !token) return undefined

    const dismissTimers = new Map()

    const client = createStompClient(token, {
      onMessage: (payload) => {
        setUnreadDelta((d) => d + 1)
        setLastNotification(payload)
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const toast = { id, ...payload }
        setToasts((arr) => [...arr, toast])
        const timer = setTimeout(() => {
          setToasts((arr) => arr.filter((t) => t.id !== id))
          dismissTimers.delete(id)
        }, TOAST_TTL_MS)
        dismissTimers.set(id, timer)
      },
      onError: (e) => {
        // eslint-disable-next-line no-console
        console.warn('[notifications] socket error:', e.message)
      },
    })

    clientRef.current = client
    client.activate()

    return () => {
      dismissTimers.forEach((t) => clearTimeout(t))
      dismissTimers.clear()
      client.deactivate().catch(() => {})
      clientRef.current = null
    }
  }, [isAuth, token])

  const dismissToast = useCallback((id) => {
    setToasts((arr) => arr.filter((t) => t.id !== id))
  }, [])

  const resetUnreadDelta = useCallback(() => {
    setUnreadDelta(0)
  }, [])

  const value = { unreadDelta, lastNotification, toasts, dismissToast, resetUnreadDelta }

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  )
}

NotificationsProvider.propTypes = {
  children: PropTypes.node.isRequired,
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationsContext)
  // Devolver defaults seguros permite usar el hook en pruebas o en árboles
  // donde el Provider aún no está montado (p.ej. tests aislados de Navbar).
  if (!ctx) {
    return {
      unreadDelta: 0,
      lastNotification: null,
      toasts: [],
      dismissToast: () => {},
      resetUnreadDelta: () => {},
    }
  }
  return ctx
}
