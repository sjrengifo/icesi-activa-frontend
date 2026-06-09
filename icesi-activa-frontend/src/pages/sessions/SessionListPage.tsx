import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as sessionApi from '../../api/sessions'
import { timeAgo } from '../../utils/formatDate'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatCard } from '../../components/ui/StatCard'

export default function SessionListPage() {
  const { data: sessions, loading, error } = useFetch(sessionApi.getMySessions)
  const { data: stats } = useFetch(sessionApi.getMySessionStats)

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar sesiones.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Mis Sesiones</h1>
        <Link to="/routines" className="btn btn-primary">▶ Nueva Sesión</Link>
      </div>

      {stats && (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <StatCard label="Total sesiones" value={stats.totalSessions ?? 0} color="green" icon="🏋️" />
          <StatCard label="Esta semana" value={stats.weekSessions ?? 0} color="cyan" icon="📅" />
          <StatCard label="Minutos totales" value={stats.totalMinutes ?? '—'} color="purple" icon="⏱" />
        </div>
      )}

      {sessions?.length === 0 ? (
        <EmptyState icon="🏃" message="No tienes sesiones registradas. ¡Inicia un entrenamiento desde una rutina!" />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Rutina</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Notas</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {(sessions ?? []).map((s) => (
                <tr key={s.id}>
                  <td>{s.sessionDate ? `${new Date(s.sessionDate).toLocaleDateString('es-CO')} · ${timeAgo(s.sessionDate)}` : '—'}</td>
                  <td>{s.routineId ? `Rutina #${s.routineId}` : 'Sin rutina'}</td>
                  <td className="text-muted text-sm">{s.startTime ? new Date(s.startTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
                  <td className="text-muted text-sm">{s.endTime ? new Date(s.endTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : 'En curso'}</td>
                  <td className="text-muted text-sm two-lines" style={{ maxWidth: '200px' }}>{s.notes ?? s.notesText ?? '—'}</td>
                  <td><Link to={`/sessions/${s.id}`} className="btn btn-sm btn-info">Ver</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
