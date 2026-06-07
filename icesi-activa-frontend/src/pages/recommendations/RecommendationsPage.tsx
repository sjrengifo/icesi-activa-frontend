import { useEffect, useMemo, useRef } from 'react'
import {
  useMyRecommendationsQuery,
  useMarkRecommendationReadMutation,
} from '../../api/queries/recommendations'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { timeAgo } from '../../utils/formatDate'

interface RecommendationItem {
  id: number
  readFlag?: boolean
  read?: boolean
  isRead?: boolean
  title?: string
  recommendationTitle?: string
  content?: string
  recommendationContent?: string
  type?: string
  recommendationType?: string
  createdAt?: string
  date?: string
  validUntil?: string
  expirationDate?: string
}

const isRecRead = (r: RecommendationItem) =>
  !!(r.readFlag ?? r.read ?? r.isRead)

const TYPE_COLOR: Record<string, 'green' | 'cyan' | 'blue' | 'gray' | 'red'> = {
  EXERCISE: 'green',
  NUTRITION: 'cyan',
  REST: 'blue',
  GENERAL: 'gray',
  MEDICAL: 'red',
}

const TYPE_ICON: Record<string, string> = {
  EXERCISE: '💪',
  NUTRITION: '🥗',
  REST: '😴',
  GENERAL: '💡',
  MEDICAL: '🏥',
}

/**
 * Vitrina TanStack Query: list + auto-mark-as-read via mutation.
 *
 * - `useMyRecommendationsQuery` reemplaza `useFetch`.
 * - `useMarkRecommendationReadMutation` invalida toda la familia
 *   `qk.recommendations.all()` en éxito → la lista re-renderiza sola con
 *   los `readFlag` actualizados, sin `refetch()` manual.
 * - El "auto-mark on mount" se hace disparando la mutación; el invalidate
 *   posterior hace el round-trip automático.
 */
export default function RecommendationsPage() {
  const { data: recommendations, isPending, isError } = useMyRecommendationsQuery()
  const markRead = useMarkRecommendationReadMutation()

  const autoMarkedRef = useRef(false)
  const list = useMemo<RecommendationItem[]>(
    () => (recommendations as RecommendationItem[] | undefined) ?? [],
    [recommendations],
  )

  useEffect(() => {
    if (autoMarkedRef.current) return
    if (list.length === 0) return
    const unread = list.filter((r) => !isRecRead(r))
    if (unread.length === 0) {
      autoMarkedRef.current = true
      return
    }
    autoMarkedRef.current = true
    // Disparamos en paralelo. El primer `onSuccess` invalidará la query y
    // todas las llamadas restantes se beneficiarán del invalidate único.
    unread.forEach((r) => { markRead.mutate(r.id) })
  }, [list, markRead])

  const handleMarkRead = (id: number) => markRead.mutate(id)

  if (isPending) return <div className="page"><Spinner /></div>
  if (isError) return <div className="page"><Alert type="error">Error al cargar recomendaciones.</Alert></div>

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
                    <div className="text-xs text-muted">{timeAgo(rec.createdAt ?? rec.date ?? '')}</div>
                    {(rec.validUntil ?? rec.expirationDate) && (
                      <div className="text-xs text-muted">Válida hasta: {new Date(rec.validUntil ?? rec.expirationDate ?? '').toLocaleDateString('es-CO')}</div>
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
