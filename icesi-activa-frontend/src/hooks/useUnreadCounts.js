import { useState, useEffect } from 'react'
import * as messagesApi from '../api/messages'
import * as notifApi from '../api/notifications'
import { useNotifications } from '../context/NotificationsContext'

/**
 * Mantiene los contadores no-leídos de mensajes y notificaciones para el
 * Navbar. Combina dos fuentes:
 *
 *   1. Polling REST cada 60 s — autoritativo, sirve como fallback si el
 *      socket no está vivo.
 *   2. Deltas del NotificationsContext — incrementos en vivo desde STOMP
 *      (`unreadDelta` para `/topic/notifications` y `msgUnreadDelta` para
 *      `/user/queue/messages`). Se aplican encima del último valor REST y
 *      se reinician en cada poll para no contar dos veces.
 */
export function useUnreadCounts() {
  const [baseMessageCount, setBaseMessageCount] = useState(0)
  const [baseNotifCount, setBaseNotifCount] = useState(0)
  const { unreadDelta, msgUnreadDelta, resetUnreadDelta, resetMsgUnreadDelta } = useNotifications()

  useEffect(() => {
    let cancelled = false

    const fetchCounts = () => {
      Promise.all([
        messagesApi.getUnreadCount().catch(() => 0),
        notifApi.getUnreadCount().catch(() => 0),
      ]).then(([m, n]) => {
        if (cancelled) return
        setBaseMessageCount(typeof m === 'number' ? m : (m?.count ?? m?.unread ?? 0))
        setBaseNotifCount(typeof n === 'number' ? n : (n?.count ?? n?.unread ?? 0))
        resetUnreadDelta()
        resetMsgUnreadDelta()
      })
    }

    fetchCounts()
    const id = setInterval(fetchCounts, 60_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [resetUnreadDelta, resetMsgUnreadDelta])

  return {
    msgCount: baseMessageCount + msgUnreadDelta,
    notifCount: baseNotifCount + unreadDelta,
  }
}
