import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createStompClient, TOPIC_NOTIFICATIONS, QUEUE_USER_MESSAGES } from '../api/socket'
import {
  pushNotification,
  pushMessage,
  dismissToast,
} from '../store/slices/notificationsSlice'
import { selectIsAuth, selectToken } from '../store/slices/authSlice'

const TOAST_TTL_MS = 5000

/**
 * Componente sin render. Reemplaza la responsabilidad que tenía el viejo
 * `NotificationsContext` de mantener una conexión STOMP única durante la
 * sesión. Cuando hay token (usuario logueado) abre el socket, despacha
 * acciones al store cuando llegan mensajes, y limpia en logout.
 */
export default function SocketBridge() {
  const dispatch = useDispatch()
  const isAuth = useSelector(selectIsAuth)
  const token = useSelector(selectToken)
  const clientRef = useRef(null)
  const timersRef = useRef(new Map())

  useEffect(() => {
    if (!isAuth || !token) return undefined

    const scheduleToastDismiss = (toastId) => {
      const timer = setTimeout(() => {
        dispatch(dismissToast(toastId))
        timersRef.current.delete(toastId)
      }, TOAST_TTL_MS)
      timersRef.current.set(toastId, timer)
    }

    const client = createStompClient(token, {
      subscriptions: {
        [TOPIC_NOTIFICATIONS]: (payload) => {
          const action = dispatch(pushNotification(payload))
          // El reducer "prepare" generó el toast.id; lo leemos del action.
          const toastId = action?.payload?.toast?.id
          if (toastId) scheduleToastDismiss(toastId)
        },
        [QUEUE_USER_MESSAGES]: (payload) => {
          const action = dispatch(pushMessage(payload))
          const toastId = action?.payload?.toast?.id
          if (toastId) scheduleToastDismiss(toastId)
        },
      },
      onError: (e) => {
        // eslint-disable-next-line no-console
        console.warn('[socket-bridge] error:', e.message)
      },
    })

    clientRef.current = client
    client.activate()

    const timers = timersRef.current
    return () => {
      timers.forEach((t) => clearTimeout(t))
      timers.clear()
      client.deactivate().catch(() => {})
      clientRef.current = null
    }
  }, [isAuth, token, dispatch])

  return null
}
