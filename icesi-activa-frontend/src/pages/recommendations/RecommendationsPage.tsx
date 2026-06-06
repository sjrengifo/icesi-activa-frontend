import { useEffect, useRef } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as recommendationsApi from '../../api/recommendations'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { timeAgo } from '../../utils/formatDate'

// readFlag es el nombre real del campo en el DTO del backend
// (RecommendationResponseDto.readFlag). Mantenemos `read`/`isRead` como
// fallbacks por compatibilidad con futuras renombradas.
const isRecRead = (r) => !!(r.readFlag ?? r.read ?? r.isRead)

const TYPE_COLOR = {
  EXERCISE: 'green',
  NUTRITION: 'cyan',
  REST: 'blue',
  GENERAL: 'gray',
  MEDICAL: 'red',
}

const TYPE_ICON = {
  EXERCISE: '💪',
  NUTRITION: '🥗',
  REST: '😴',
  GENERAL: '💡',
  MEDICAL: '🏥',
}

export default function RecommendationsPage() {
  const { data: recommendations, loading, error, refetch } = useFetch(recommendationsApi.getMyRecommendations)

  // Auto-mark-as-read: cuando el estudiante abre esta página, todas las
  // recomendaciones no leídas se marcan automáticamente en backend. Esto evita
  // que el entrenador siga viéndolas como "Sin leer" después de que el alumno
  // ya las vio. Una sola pasada por sesión gracias a `autoMarkedRef`.
  const autoMarkedRef = useRef(false)
  useEffect(() => {
    if (autoMarkedRef.current) return
    if (!recommendations || recommendations.length === 0) return
    const unread = recommendations.filter((r) => !isRecRead(r))
    if (unread.length === 0) {
      autoMarkedRef.current = true
      return
    }
    autoMarkedRef.current = true
    Promise.all(
      unread.map((r) => recommendationsApi.markRecommendationRead(r.id).catch(() => null)),
    ).then(() => refetch())
  }, [recommendations, refetch])

  const handleMarkRead = async (id) => {
    await recommendationsApi.markRecommendationRead(id).catch(() => {})
    refetch()
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar recomendaciones.</Alert></div>

  const list = recommendations ?? []
  const unreadCount = list.filter((r) => !isRecRead(r)).length

  return (
    <div className="page-mid">
      <div className="page-header">
        <div>
          <h1>Recomendaciones</h1>
          {unreadCount > 0 && <p className="text-muted text-sm">{unreadCount} sin leer</p>}
        </div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="💡" message="No tienes recomendaciones aún. Tu entrenador podrá enviarte recomendaciones personalizadas." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {list.map((rec) => {
            const isUnread = !isRecRead(rec)
            const type = rec.type ?? rec.recommendationType ?? 'GENERAL'
            return (
              <div
                key={rec.id}
                className="card"
                style={{
                  borderColor: isUnread ? 'var(--accent3)' : 'var(--border)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{TYPE_ICON[type] ?? '💡'}</span>
                    <div>
                      <h3 style={{ fontSize: '1rem', fontWeight: isUnread ? 700 : 600 }}>
                        {rec.title ?? rec.recommendationTitle}
                      </h3>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
                        <Badge color={TYPE_COLOR[type] ?? 'gray'}>{type}</Badge>
                        {isUnread && <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>Nueva</span>}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="text-xs text-muted">{timeAgo(rec.createdAt ?? rec.date)}</div>
                    {(rec.validUntil ?? rec.expirationDate) && (
                      <div className="text-xs text-muted">Válida hasta: {new Date(rec.validUntil ?? rec.expirationDate).toLocaleDateString('es-CO')}</div>
                    )}
                  </div>
                </div>

                <p style={{ color: 'var(--muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                  {rec.content ?? rec.recommendationContent}
                </p>

                {isUnread && (
                  <div style={{ marginTop: '1rem' }}>
                    <Button variant="secondary" size="sm" onClick={() => handleMarkRead(rec.id)}>
                      ✓ Marcar como leída
                    </Button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
