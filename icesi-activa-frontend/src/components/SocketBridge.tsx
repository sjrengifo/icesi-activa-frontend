import { useEffect, useRef } from 'react'
import type { Client } from '@stomp/stompjs'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { createStompClient, TOPIC_NOTIFICATIONS, QUEUE_USER_MESSAGES } from '../api/socket'
import {
  pushNotification,
  pushMessage,
  dismissToast,
} from '../store/slices/notificationsSlice'
import { selectIsAuth, selectToken } from '../store/slices/authSlice'
import type { NotificationPayload, MessagePayload } from '../types/dto'
import { queryClient } from '../lib/queryClient'
import { qk } from '../api/queries/keys'

const TOAST_TTL_MS = 5000

/**
 * Componente sin render. Reemplaza la responsabilidad que tenía el viejo
 * `NotificationsContext` de mantener una conexión STOMP única durante la
 * sesión. Cuando hay token (usuario logueado) abre el socket, despacha
 * acciones al store cuando llegan mensajes, y limpia en logout.
 */
export default function SocketBridge() {
  const dispatch = useAppDispatch()
  const isAuth = useAppSelector(selectIsAuth)
  const token = useAppSelector(selectToken)
  const clientRef = useRef<Client | null>(null)
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  useEffect(() => {
    if (!isAuth || !token) return undefined

    const scheduleToastDismiss = (toastId: string) => {
      const timer = setTimeout(() => {
        dispatch(dismissToast(toastId))
        timersRef.current.delete(toastId)
      }, TOAST_TTL_MS)
      timersRef.current.set(toastId, timer)
    }

    const client = createStompClient(token, {
      subscriptions: {
        [TOPIC_NOTIFICATIONS]: (payload: NotificationPayload) => {
          const action = dispatch(pushNotification(payload))
          const toastId = action?.payload?.toast?.id
          if (toastId) scheduleToastDismiss(toastId)
          // Invalida toda la familia de queries de notifications. Cualquier
          // página que esté observando `mine` o `unreadCount` refetcha sola.
          void queryClient.invalidateQueries({ queryKey: qk.notifications.all() })
        },
        [QUEUE_USER_MESSAGES]: (payload: MessagePayload) => {
          const action = dispatch(pushMessage(payload))
          const toastId = action?.payload?.toast?.id
          if (toastId) scheduleToastDismiss(toastId)
          // Igual con messages: inbox, sent, conversación, unread count.
          void queryClient.invalidateQueries({ queryKey: qk.messages.all() })
        },
      },
      onError: (e: Error) => {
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
