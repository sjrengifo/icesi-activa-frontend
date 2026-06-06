import { useState, useEffect } from 'react'
import { useFetch } from '../../hooks/useFetch'
import { useNotifications } from '../../context/NotificationsContext'
import * as notifApi from '../../api/notifications'
import { timeAgo } from '../../utils/formatDate'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'

const PRIORITY_COLOR = { HIGH: 'red', MEDIUM: 'orange', LOW: 'gray', NORMAL: 'blue', INFO: 'blue' }
const TYPE_ICON = {
  EVENT: '📅', EVENT_CREATED: '📅', EVENT_UPDATED: '📝', EVENT_CANCELLED: '❌',
  SPACE_CREATED: '🏟️', SPACE_UPDATED: '📝', SPACE_DELETED: '❌',
  RECOMMENDATION: '💡', MESSAGE: '💬', SYSTEM: '🔔', ALERT: '⚠️',
}

export default function NotificationsPage() {
  const { data: notifications, loading, error, refetch, setData } = useFetch(notifApi.getMyNotifications)
  const { lastNotification } = useNotifications()
  const [showUnread, setShowUnread] = useState(false)
  const [markingAll, setMarkingAll] = useState(false)

  // Prepend al recibir un push (sin refetch). Usa un id local prefijado para
  // no chocar con ids del backend; la próxima recarga lo reemplaza con el real.
  useEffect(() => {
    if (!lastNotification) return
    setData((prev) => {
      const list = prev ?? []
      const localId = `live-${Date.now()}`
      const live = {
        id: localId,
        notificationType: lastNotification.type,
        notificationTitle: lastNotification.title,
        notificationContent: lastNotification.content,
        priorityLevel: lastNotification.priorityLevel,
        referenceId: lastNotification.referenceId,
        referenceType: lastNotification.referenceType,
        sendDate: lastNotification.sendDate,
        readFlag: false,
      }
      return [live, ...list]
    })
  }, [lastNotification, setData])

  const handleMarkAll = async () => {
    setMarkingAll(true)
    try {
      await notifApi.markAllRead()
      refetch()
    } finally {
      setMarkingAll(false)
    }
  }

  const handleMarkOne = async (id) => {
    // Items "live-*" provienen del push STOMP y no existen aún por su id en
    // la respuesta REST → refetch los reemplaza por la fila real persistida.
    if (typeof id === 'string' && id.startsWith('live-')) {
      refetch()
      return
    }
    await notifApi.markNotificationRead(id).catch(() => {})
    refetch()
  }

  const list = (notifications ?? []).filter((n) => !showUnread || !(n.readFlag ?? n.read))
  const unreadCount = (notifications ?? []).filter((n) => !(n.readFlag ?? n.read)).length

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar notificaciones.</Alert></div>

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
            <Button variant="secondary" size="sm" onClick={handleMarkAll} loading={markingAll}>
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
                onClick={() => isUnread && handleMarkOne(n.id)}
              >
                <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>
                  {TYPE_ICON[n.type ?? n.notificationType] ?? '🔔'}
                </span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: isUnread ? 700 : 400 }}>
                      {n.title ?? n.notificationTitle}
                    </h4>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className={`badge badge-${PRIORITY_COLOR[n.priority ?? n.priorityLevel] ?? 'gray'}`}>
                        {n.priority ?? n.priorityLevel ?? 'NORMAL'}
                      </span>
                      {isUnread && <div className="unread-dot" />}
                    </div>
                  </div>
                  <p className="text-muted text-sm" style={{ marginTop: '0.25rem' }}>{n.content ?? n.notificationContent}</p>
                  <p className="text-xs text-muted" style={{ marginTop: '0.4rem' }}>
                    {timeAgo(n.sendDate)}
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
