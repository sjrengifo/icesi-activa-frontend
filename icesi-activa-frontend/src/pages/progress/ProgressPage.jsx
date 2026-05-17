import { useFetch } from '../../hooks/useFetch'
import * as progressApi from '../../api/progress'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'

function WeeklyChart({ weeklyData }) {
  if (!weeklyData || typeof weeklyData !== 'object') return null
  const entries = Object.entries(weeklyData).slice(-7)
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1)

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Sesiones por semana</h3>
      <div className="chart-bar-group">
        {entries.map(([label, value]) => (
          <div key={label} className="chart-bar-col">
            <div
              className="chart-bar"
              style={{ height: `${Math.max((Number(value) / max) * 100, 5)}%` }}
              title={`${value} sesiones`}
            />
            <span className="chart-bar-label">{String(label).slice(-5)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ProgressPage() {
  const { data: stats, loading: sl, error: se } = useFetch(progressApi.getMyStats)
  const { data: weekly, loading: wl } = useFetch(progressApi.getMyWeekly)
  const { data: progress, loading: pl, error: pe } = useFetch(progressApi.getMyProgress)

  if (sl || wl || pl) return <div className="page"><Spinner /></div>
  if (se || pe) return <div className="page"><Alert type="error">Error al cargar el progreso.</Alert></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Mi Progreso</h1></div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <StatCard label="Total sesiones" value={stats?.totalSessions ?? 0} color="green" icon="🏃" />
        <StatCard label="Ejercicios completados" value={stats?.completedExercises ?? stats?.totalExercises ?? 0} color="cyan" icon="💪" />
        <StatCard label="Esfuerzo promedio" value={stats?.avgEffort ? `${stats.avgEffort}/10` : '—'} color="purple" icon="⚡" />
      </div>

      <WeeklyChart weeklyData={weekly} />

      <div className="section-title">Registro reciente</div>

      {!progress || progress.length === 0 ? (
        <EmptyState icon="📈" message="No tienes registros de progreso aún." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Ejercicio</th>
                <th>Series</th>
                <th>Reps</th>
                <th>Peso</th>
                <th>Esfuerzo</th>
                <th>Completado</th>
              </tr>
            </thead>
            <tbody>
              {progress.slice(0, 50).map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 500 }}>{p.exerciseId ? `Ejercicio #${p.exerciseId}` : '—'}</td>
                  <td>{p.sets ?? p.completedSets ?? '—'}</td>
                  <td>{p.reps ?? p.completedReps ?? '—'}</td>
                  <td>{(p.weight ?? p.weightUsed) ? `${p.weight ?? p.weightUsed} kg` : '—'}</td>
                  <td>
                    <div className="effort-dots">
                      {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                        <div key={n} className={`effort-dot ${n <= (p.effort ?? p.effortLevel ?? 0) ? 'active' : ''}`} />
                      ))}
                    </div>
                  </td>
                  <td>
                    <span style={{ color: (p.completed ?? p.isCompleted) ? 'var(--accent)' : 'var(--muted)' }}>
                      {(p.completed ?? p.isCompleted) ? '✓' : '○'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
