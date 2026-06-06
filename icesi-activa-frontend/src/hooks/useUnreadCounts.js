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
 *   2. unreadDelta del NotificationsContext — incrementos en vivo desde el
 *      topic STOMP. Se aplica encima del último valor REST y se reinicia en
 *      cada poll para no contar dos veces.
 */
export function useUnreadCounts() {
  const [msgCount, setMsgCount] = useState(0)
  const [baseNotifCount, setBaseNotifCount] = useState(0)
  const { unreadDelta, resetUnreadDelta } = useNotifications()

  useEffect(() => {
    let cancelled = false

    const fetchCounts = () => {
      Promise.all([
        messagesApi.getUnreadCount().catch(() => 0),
        notifApi.getUnreadCount().catch(() => 0),
      ]).then(([m, n]) => {
        if (cancelled) return
        setMsgCount(typeof m === 'number' ? m : (m?.count ?? 0))
        setBaseNotifCount(typeof n === 'number' ? n : (n?.count ?? 0))
        resetUnreadDelta()
      })
    }

    fetchCounts()
    const id = setInterval(fetchCounts, 60_000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [resetUnreadDelta])

  return { msgCount, notifCount: baseNotifCount + unreadDelta }
}
