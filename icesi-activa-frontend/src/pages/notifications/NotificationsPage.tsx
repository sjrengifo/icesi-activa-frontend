import { useState } from 'react'
import {
  useMyNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from '../../api/queries/notifications'
import { timeAgo } from '../../utils/formatDate'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: 'red', MEDIUM: 'orange', LOW: 'gray', NORMAL: 'blue', INFO: 'blue',
}
const TYPE_ICON: Record<string, string> = {
  EVENT: '📅', EVENT_CREATED: '📅', EVENT_UPDATED: '📝', EVENT_CANCELLED: '❌',
  SPACE_CREATED: '🏟️', SPACE_UPDATED: '📝', SPACE_DELETED: '❌',
  RECOMMENDATION: '💡', MESSAGE: '💬', SYSTEM: '🔔', ALERT: '⚠️',
}

interface NotificationItem {
  id: number
  type?: string
  notificationType?: string
  title?: string
  notificationTitle?: string
  content?: string
  notificationContent?: string
  priority?: string
  priorityLevel?: string
  sendDate?: string
  readFlag?: boolean
  read?: boolean
}

/**
 * Vitrina TanStack Query: list + mutations.
 *
 *  - El "live prepend" del viejo `setData` ya no es necesario: `SocketBridge`
 *    invalida `qk.notifications.all()` cuando llega un push STOMP, así esta
 *    query se refresca automáticamente y la nueva notificación aparece
 *    arriba sin código aquí.
 *  - `markRead` y `markAllRead` invalidan la familia → la lista se actualiza
 *    sola sin `refetch()` manual.
 */
export default function NotificationsPage() {
  const { data: notifications, isPending, isError } = useMyNotificationsQuery()
  const markReadMutation = useMarkNotificationReadMutation()
  const markAllMutation = useMarkAllNotificationsReadMutation()
  const [showUnread, setShowUnread] = useState(false)

  const list = ((notifications as NotificationItem[] | undefined) ?? [])
    .filter((n) => !showUnread || !(n.readFlag ?? n.read))

  const unreadCount = ((notifications as NotificationItem[] | undefined) ?? [])
    .filter((n) => !(n.readFlag ?? n.read)).length

  if (isPending) return <div className="page"><Spinner /></div>
  if (isError) return <div className="page"><Alert type="error">Error al cargar notificaciones.</Alert></div>

  return (
    <div className="page-mid">
      <div className="page-header">
        <div>
          <h1>Notificaciones</h1>
          {unreadCount > 0 && <p className="text-muted text-sm">{unreadCount} sin leer</p>}
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.88rem', color: 'var(--muted)' }}>
            <input type="checkbox" checked={showUnread} onChange={(e) => setShowUnread(e.target.checked)} />
            Solo no leídas
          </label>
          {unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => markAllMutation.mutate()}
              loading={markAllMutation.isPending}
            >
              Marcar todo como leído
            </Button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="🔔" message="No tienes notificaciones." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {list.map((n) => {
            const isUnread = !(n.readFlag ?? n.read)
            return (
              <div
                key={n.id}
                className="card"
                style={{
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start',
                  borderColor: isUnread ? 'var(--accent2)' : 'var(--border)',
                  cursor: isUnread ? 'pointer' : 'default',
                }}
                onClick={() => isUnread && markReadMutation.mutate(n.id)}
              >
                <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>
                  {TYPE_ICON[n.type ?? n.notificationType ?? ''] ?? '🔔'}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: isUnread ? 700 : 400 }}>
                      {n.title ?? n.notificationTitle}
                    </h4>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className={`badge badge-${PRIORITY_COLOR[n.priority ?? n.priorityLevel ?? ''] ?? 'gray'}`}>
                        {n.priority ?? n.priorityLevel ?? 'NORMAL'}
                      </span>
                      {isUnread && <div className="unread-dot" />}
                    </div>
                  </div>
                  <p className="text-muted text-sm" style={{ marginTop: '0.25rem' }}>{n.content ?? n.notificationContent}</p>
                  <p className="text-xs text-muted" style={{ marginTop: '0.4rem' }}>
                    {timeAgo(n.sendDate ?? '')}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
