import { useParams, useNavigate } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as sessionApi from '../../api/sessions'
import * as progressApi from '../../api/progress'
import * as exercisesApi from '../../api/exercises'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'

export default function SessionDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: session, loading: sl, error: se } = useFetch(() => sessionApi.getSessionById(id), [id])
  const { data: progress, loading: pl } = useFetch(() => progressApi.getSessionProgress(id), [id])
  const { data: exercises } = useFetch(exercisesApi.getAllExercises)

  // Build id→name map for exercises
  const exerciseMap = (exercises ?? []).reduce((acc, ex) => {
    acc[ex.id] = ex.name
    return acc
  }, {})

  if (sl || pl) return <div className="page"><Spinner /></div>
  if (se) return <div className="page"><Alert type="error">No se pudo cargar la sesión.</Alert></div>
  if (!session) return null

  const duration = session.startTime && session.endTime
    ? Math.round((new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 60000)
    : null

  return (
    <div className="page-mid">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>

      <div className="card card-lg" style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
          Sesión del {session.sessionDate ? new Date(session.sessionDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) : '—'}
        </h1>
        <div className="grid-3">
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Inicio</div>
            <div style={{ fontWeight: 600 }}>{session.startTime ? new Date(session.startTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : '—'}</div>
          </div>
          <div>
            <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fin</div>
            <div style={{ fontWeight: 600 }}>{session.endTime ? new Date(session.endTime).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) : 'En curso'}</div>
          </div>
          {duration && (
            <div>
              <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Duración</div>
              <div style={{ fontWeight: 600, color: 'var(--accent)' }}>{duration} min</div>
            </div>
          )}
        </div>
        {(session.notes ?? session.notesText) && (
          <p style={{ marginTop: '1rem', color: 'var(--muted)', fontStyle: 'italic' }}>{session.notes ?? session.notesText}</p>
        )}
      </div>

      <div className="section-title">Ejercicios completados</div>

      {!progress || progress.length === 0 ? (
        <EmptyState icon="💪" message="No hay registros de progreso para esta sesión." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Ejercicio</th>
                <th>Series</th>
                <th>Reps</th>
                <th>Peso</th>
                <th>Tiempo</th>
                <th>Esfuerzo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {(progress ?? []).map((p) => (
                <tr key={p.id}>
                  <td>{p.exerciseName ?? exerciseMap[p.exerciseId] ?? `Ejercicio #${p.exerciseId}`}</td>
                  <td>{p.sets ?? p.completedSets ?? '—'}</td>
                  <td>{p.reps ?? p.completedReps ?? '—'}</td>
                  <td>{(p.weight ?? p.weightUsed) ? `${p.weight ?? p.weightUsed} kg` : '—'}</td>
                  <td>{(p.time ?? p.completedTime) ? `${p.time ?? p.completedTime}s` : '—'}</td>
                  <td>{(p.effort ?? p.effortLevel) ? `${p.effort ?? p.effortLevel}/10` : '—'}</td>
                  <td>
                    <span style={{ color: (p.completed ?? p.isCompleted) ? 'var(--accent)' : 'var(--muted)' }}>
                      {(p.completed ?? p.isCompleted) ? '✓ Completado' : '○ Pendiente'}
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
