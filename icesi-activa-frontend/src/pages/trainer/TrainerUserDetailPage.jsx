import { useParams, useNavigate, Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as usersApi from '../../api/users'
import * as progressApi from '../../api/progress'
import * as routineApi from '../../api/routines'
import * as recsApi from '../../api/recommendations'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'

export default function TrainerUserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: user, loading: ul, error: ue } = useFetch(() => usersApi.getUserById(id), [id])
  const { data: stats, loading: sl } = useFetch(() => progressApi.getUserStats(id), [id])
  const { data: routines, loading: rl } = useFetch(() => routineApi.getUserRoutines(id), [id])
  const { data: recs, loading: rcl } = useFetch(() => recsApi.getUserRecommendations(id), [id])

  if (ul || sl || rl || rcl) return <div className="page"><Spinner /></div>
  if (ue) return <div className="page"><Alert type="error">No se pudo cargar el perfil del usuario.</Alert></div>
  if (!user) return null

  return (
    <div className="page">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>

      <div className="card card-lg" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Avatar name={user.name} size="lg" imageUrl={user.profilePicture} />
          <div>
            <h1 style={{ fontSize: '1.5rem' }}>{user.name}</h1>
            <p className="text-muted">{user.email}</p>
          </div>
        </div>
      </div>

      {stats && (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <StatCard label="Total sesiones" value={stats.totalSessions ?? 0} color="green" icon="🏃" />
          <StatCard label="Ejercicios completados" value={stats.completedExercises ?? 0} color="cyan" icon="💪" />
          <StatCard
            label="Esfuerzo promedio"
            value={stats.avgEffortLevel != null ? `${Number(stats.avgEffortLevel).toFixed(1)}/10` : '—'}
            color="purple"
            icon="⚡"
          />
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="section-title">Rutinas</div>
      </div>

      {routines?.length === 0 ? (
        <div className="card" style={{ marginBottom: '1.5rem' }}><EmptyState icon="📋" message="Sin rutinas activas." /></div>
      ) : (
        <div className="grid-auto" style={{ marginBottom: '1.5rem' }}>
          {(routines ?? []).slice(0, 6).map((r) => (
            <div key={r.id} className="card" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span>📋</span>
              <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{r.name ?? r.routineName}</span>
              {(r.template ?? r.isTemplate) && <Badge color="purple">Plantilla</Badge>}
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="section-title">Recomendaciones enviadas</div>
        <Link to={`/trainer/recommendations/new?userId=${id}`} className="btn btn-sm btn-primary">+ Nueva</Link>
      </div>

      {recs?.length === 0 ? (
        <EmptyState icon="💡" message="No has enviado recomendaciones a este usuario." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(recs ?? []).map((rec) => (
            <div key={rec.id} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '1.5rem' }}>💡</span>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ fontSize: '0.95rem' }}>{rec.title ?? rec.recommendationTitle}</h4>
                  <Badge color="blue">{rec.type ?? rec.recommendationType}</Badge>
                </div>
                <p className="text-muted text-sm" style={{ marginTop: '0.25rem' }}>{rec.content ?? rec.recommendationContent}</p>
                <p className="text-xs text-muted" style={{ marginTop: '0.4rem' }}>
                  {rec.date ?? rec.recommendationDate ? new Date(rec.date ?? rec.recommendationDate).toLocaleDateString('es-CO') : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
