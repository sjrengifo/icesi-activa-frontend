import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as assignmentsApi from '../../api/assignments'
import { Spinner } from '../../components/ui/Spinner'
import { Avatar } from '../../components/ui/Avatar'
import { StatCard } from '../../components/ui/StatCard'

export default function TrainerDashboardPage() {
  const { user } = useAuth()
  const { data: assignments, loading } = useFetch(() => assignmentsApi.getTrainerAssignments(user?.id), [user?.id])

  const active = (assignments ?? []).filter((a) => a.active ?? a.isActive)

  return (
    <div className="page">
      <div className="page-header"><h1>🎯 Panel Entrenador</h1></div>

      {loading ? <Spinner /> : (
        <>
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            <StatCard label="Usuarios asignados" value={active.length} color="green" icon="👥" />
          </div>

          <div className="section-title">Mis usuarios asignados</div>

          <div className="grid-auto" style={{ marginTop: '1rem' }}>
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
          </div>
        </>
      )}
    </div>
  )
}
