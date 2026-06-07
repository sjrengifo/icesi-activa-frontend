import { useQuery } from '@tanstack/react-query'
import { useAppSelector } from '../store/hooks'
import {
  selectUnreadDelta,
  selectMsgUnreadDelta,
} from '../store/slices/notificationsSlice'
import * as messagesApi from '../api/messages'
import * as notifApi from '../api/notifications'
import { qk } from '../api/queries/keys'

const POLL_MS = 60_000

const extractCount = (r: unknown): number => {
  if (typeof r === 'number') return r
  if (r && typeof r === 'object') {
    const obj = r as { count?: number; unread?: number }
    return obj.count ?? obj.unread ?? 0
  }
  return 0
}

/**
 * Contadores combinados de no-leídos para el Navbar.
 *
 * Antes: `setInterval(fetchCounts, 60_000)` manual + `useState` local.
 * Ahora: dos `useQuery` con `refetchInterval` (TanStack se encarga de
 * iniciar, parar y deduplicar el polling). Los deltas STOMP de Redux se
 * suman encima de la última cifra cacheada — siguen siendo el camino
 * "live" hasta que el siguiente poll (o un invalidate desde SocketBridge)
 * reescriba el valor base.
 */
export function useUnreadCounts() {
  const unreadDelta = useAppSelector(selectUnreadDelta)
  const msgUnreadDelta = useAppSelector(selectMsgUnreadDelta)

  const { data: messageBase = 0 } = useQuery({
    queryKey: qk.messages.unreadCount(),
    queryFn: async () => extractCount(await messagesApi.getUnreadCount()),
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
  })

  const { data: notifBase = 0 } = useQuery({
    queryKey: qk.notifications.unreadCount(),
    queryFn: async () => extractCount(await notifApi.getUnreadCount()),
    refetchInterval: POLL_MS,
    refetchIntervalInBackground: false,
  })

  return {
    msgCount: messageBase + msgUnreadDelta,
    notifCount: notifBase + unreadDelta,
  }
}
