import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as assignmentsApi from '../../api/assignments'
import * as recommendationsApi from '../../api/recommendations'
import { Spinner } from '../../components/ui/Spinner'
import { Avatar } from '../../components/ui/Avatar'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { timeAgo } from '../../utils/formatDate'

export default function TrainerDashboardPage() {
  const { user } = useAuth()
  const { data: assignments, loading: al } = useFetch(() => assignmentsApi.getTrainerAssignments(user?.id), [user?.id])
  // Recomendaciones ENVIADAS por este trainer (no las recibidas).
  const { data: recentRecs, loading: rl } = useFetch(
    () => (user?.id ? recommendationsApi.getByTrainer(user.id) : Promise.resolve([])),
    [user?.id],
  )

  const active = (assignments ?? []).filter((a) => a.active ?? a.isActive)
  const latestRecs = (recentRecs ?? []).slice(0, 3)
  const loading = al || rl

  return (
    <div className="page">
      <div className="page-header"><h1>🎯 Panel Entrenador</h1></div>

      {loading ? <Spinner /> : (
        <>
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <StatCard label="Usuarios asignados" value={active.length} color="green" icon="👥" />
            <StatCard label="Recomendaciones enviadas" value={(recentRecs ?? []).length} color="purple" icon="💡" />
          </div>

          <div className="section-title" style={{ marginBottom: '1rem' }}>Mis usuarios asignados</div>

          {active.length === 0 ? (
            <EmptyState icon="👥" message="No tienes usuarios asignados aún." />
          ) : (
            <div className="grid-auto" style={{ marginTop: '1rem', marginBottom: '2rem' }}>
              {active.map((a) => (
                <Link
                  key={a.id}
                  to={`/trainer/users/${a.userId ?? a.user?.id}`}
                  className="card module-card mc-cyan"
                  style={{ textDecoration: 'none' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <Avatar name={a.userName ?? a.user?.name ?? 'U'} size="md" />
                    <div>
                      <div style={{ fontWeight: 600 }}>{a.userName ?? a.user?.name ?? `Usuario #${a.userId}`}</div>
                      <div className="text-muted text-xs">{a.userEmail ?? a.user?.email ?? ''}</div>
                    </div>
                  </div>
                  <p className="text-sm text-muted">Ver progreso y recomendaciones →</p>
                </Link>
              ))}

              <Link to="/trainer/recommendations/new" className="card module-card mc-purple" style={{ textDecoration: 'none' }}>
                <div className="module-card-icon">💡</div>
                <div className="module-card-title">Nueva Recomendación</div>
                <div className="module-card-desc">Envía una recomendación a un usuario</div>
              </Link>

              <Link to="/trainer/recommendations/mine" className="card module-card mc-cyan" style={{ textDecoration: 'none' }}>
                <div className="module-card-icon">📋</div>
                <div className="module-card-title">Mis recomendaciones</div>
                <div className="module-card-desc">Editar o eliminar tus recomendaciones</div>
              </Link>
            </div>
          )}

          {latestRecs.length > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div className="section-title" style={{ margin: 0 }}>Recomendaciones recientes enviadas</div>
                <Link to="/trainer/recommendations/mine" className="btn btn-sm btn-ghost">Ver todas →</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {latestRecs.map((rec) => (
                  <div key={rec.id} className="card" style={{ padding: '1rem 1.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{rec.title ?? rec.recommendationTitle}</div>
                        <div className="text-muted text-xs" style={{ marginTop: '0.2rem' }}>
                          Para: {rec.userName ?? rec.user?.name ?? `Usuario #${rec.userId}`}
                        </div>
                      </div>
                      <span className="text-xs text-muted">{timeAgo(rec.recommendationDate ?? rec.createdAt ?? rec.date)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
