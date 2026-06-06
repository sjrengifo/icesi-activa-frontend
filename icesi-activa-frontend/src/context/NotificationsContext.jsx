import PropTypes from 'prop-types'
import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { createStompClient, TOPIC_NOTIFICATIONS, QUEUE_USER_MESSAGES } from '../api/socket'

const NotificationsContext = createContext(null)

const TOAST_TTL_MS = 5000

const newToastId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export function NotificationsProvider({ children }) {
  const { isAuth, token } = useAuth()

  const [unreadDelta, setUnreadDelta] = useState(0)
  const [lastNotification, setLastNotification] = useState(null)
  const [msgUnreadDelta, setMsgUnreadDelta] = useState(0)
  const [lastMessage, setLastMessage] = useState(null)
  const [toasts, setToasts] = useState([])
  const clientRef = useRef(null)

  useEffect(() => {
    if (!isAuth || !token) return undefined

    const dismissTimers = new Map()

    const pushToast = (toast) => {
      const id = newToastId()
      const full = { id, ...toast }
      setToasts((arr) => [...arr, full])
      const timer = setTimeout(() => {
        setToasts((arr) => arr.filter((t) => t.id !== id))
        dismissTimers.delete(id)
      }, TOAST_TTL_MS)
      dismissTimers.set(id, timer)
    }

    const client = createStompClient(token, {
      subscriptions: {
        [TOPIC_NOTIFICATIONS]: (payload) => {
          setUnreadDelta((d) => d + 1)
          setLastNotification(payload)
          pushToast(payload)
        },
        [QUEUE_USER_MESSAGES]: (payload) => {
          setMsgUnreadDelta((d) => d + 1)
          setLastMessage(payload)
          pushToast({
            type: 'MESSAGE_RECEIVED',
            title: payload.senderName || 'Nuevo mensaje',
            content: payload.messageContent,
            senderId: payload.senderId,
          })
        },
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

  const resetUnreadDelta = useCallback(() => setUnreadDelta(0), [])
  const resetMsgUnreadDelta = useCallback(() => setMsgUnreadDelta(0), [])

  const value = {
    unreadDelta,
    lastNotification,
    msgUnreadDelta,
    lastMessage,
    toasts,
    dismissToast,
    resetUnreadDelta,
    resetMsgUnreadDelta,
  }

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
      msgUnreadDelta: 0,
      lastMessage: null,
      toasts: [],
      dismissToast: () => {},
      resetUnreadDelta: () => {},
      resetMsgUnreadDelta: () => {},
    }
  }
  return ctx
}
