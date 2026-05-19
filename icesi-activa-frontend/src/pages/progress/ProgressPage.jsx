import PropTypes from 'prop-types'
import { useState, useCallback } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as progressApi from '../../api/progress'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'

const DAY_LABEL = {
  MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié',
  THURSDAY: 'Jue', FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom',
}

/**
 * Bar chart — sessions by day of week (from weeklyData.byDayOfWeek).
 * weeklyData shape: { weekStart, weekEnd, totalRecords, completedExercises,
 *                     avgEffortLevel, byDayOfWeek: { MONDAY: n, ... } }
 */
function WeeklyChart({ weeklyData }) {
  if (!weeklyData?.byDayOfWeek) return null

  const byDay = weeklyData.byDayOfWeek
  const entries = Object.entries(byDay) // [["MONDAY", 2], ...]
  const max = Math.max(...entries.map(([, v]) => Number(v) || 0), 1)

  const weekRange = weeklyData.weekStart && weeklyData.weekEnd
    ? `${weeklyData.weekStart} → ${weeklyData.weekEnd}`
    : ''

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>Registros de ejercicio — semana actual</h3>
        {weekRange && <span className="text-xs text-muted">{weekRange}</span>}
      </div>

      {entries.every(([, v]) => Number(v) === 0) ? (
        <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '1rem 0' }}>
          Sin registros esta semana
        </p>
      ) : (
        <div className="chart-bar-group">
          {entries.map(([day, value]) => (
            <div key={day} className="chart-bar-col">
              <span className="text-xs text-muted" style={{ marginBottom: '4px' }}>
                {Number(value) > 0 ? Number(value) : ''}
              </span>
              <div
                className="chart-bar"
                style={{ height: `${Math.max((Number(value) / max) * 100, Number(value) > 0 ? 8 : 3)}%` }}
                title={`${DAY_LABEL[day] ?? day}: ${value} registro(s)`}
              />
              <span className="chart-bar-label">{DAY_LABEL[day] ?? day}</span>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem', flexWrap: 'wrap' }}>
        <span className="text-sm text-muted">
          Total esta semana: <strong style={{ color: 'var(--text)' }}>{weeklyData.totalRecords ?? 0}</strong>
        </span>
        <span className="text-sm text-muted">
          Completados: <strong style={{ color: 'var(--accent)' }}>{weeklyData.completedExercises ?? 0}</strong>
        </span>
        {weeklyData.avgEffortLevel && (
          <span className="text-sm text-muted">
            Esfuerzo promedio: <strong style={{ color: 'var(--accent2)' }}>{Number(weeklyData.avgEffortLevel).toFixed(1)}/10</strong>
          </span>
        )}
      </div>
    </div>
  )
}

/**
 * Horizontal bar chart — effort level distribution (1–10) from full progress history.
 */
function EffortChart({ progress }) {
  if (!progress || progress.length === 0) return null

  const withEffort = progress.filter((p) => p.effortLevel != null)
  if (withEffort.length === 0) return null

  const counts = Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    count: withEffort.filter((p) => p.effortLevel === i + 1).length,
  }))
  const max = Math.max(...counts.map((c) => c.count), 1)

  const EFFORT_COLOR = (level) => {
    if (level <= 3) return 'var(--accent)'       // green — easy
    if (level <= 6) return 'var(--accent2)'      // blue — moderate
    if (level <= 8) return '#f59e0b'             // amber — hard
    return '#ef4444'                             // red — max
  }

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Distribución de esfuerzo (histórico)</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {counts.map(({ level, count }) => (
          <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '20px', textAlign: 'right', fontSize: '0.78rem', color: 'var(--muted)', flexShrink: 0 }}>{level}</span>
            <div style={{ flex: 1, background: 'var(--border)', borderRadius: '3px', height: '14px', overflow: 'hidden' }}>
              <div style={{
                width: `${Math.max((count / max) * 100, count > 0 ? 2 : 0)}%`,
                height: '100%',
                background: EFFORT_COLOR(level),
                borderRadius: '3px',
                transition: 'width 0.3s ease',
              }} />
            </div>
            <span style={{ width: '28px', fontSize: '0.78rem', color: 'var(--muted)', flexShrink: 0 }}>
              {count > 0 ? count : ''}
            </span>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
        Basado en {withEffort.length} registro(s) con nivel de esfuerzo registrado
      </p>
    </div>
  )
}

WeeklyChart.propTypes = { weeklyData: PropTypes.object }
EffortChart.propTypes = { progress: PropTypes.array }

export default function ProgressPage() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' })

  const progressFn = useCallback(() => {
    if (dateRange.from && dateRange.to) {
      return progressApi.getMyRange(dateRange.from, dateRange.to)
    }
    return progressApi.getMyProgress()
  }, [dateRange.from, dateRange.to])

  const { data: stats, loading: sl, error: se } = useFetch(progressApi.getMyStats)
  const { data: weekly, loading: wl } = useFetch(progressApi.getMyWeekly)
  const { data: progress, loading: pl, error: pe } = useFetch(progressFn, [progressFn])

  const isFiltered = !!(dateRange.from && dateRange.to)

  if (sl || wl || pl) return <div className="page"><Spinner /></div>
  if (se || pe) return <div className="page"><Alert type="error">Error al cargar el progreso.</Alert></div>

  return (
    <div className="page">
      <div className="page-header"><h1>Mi Progreso</h1></div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <StatCard label="Total sesiones" value={stats?.totalSessions ?? 0} color="green" icon="🏃" />
        <StatCard label="Ejercicios completados" value={stats?.completedExercises ?? 0} color="cyan" icon="💪" />
        <StatCard
          label="Esfuerzo promedio"
          value={stats?.avgEffortLevel ? `${Number(stats.avgEffortLevel).toFixed(1)}/10` : '—'}
          color="purple"
          icon="⚡"
        />
      </div>

      <div className="grid-2" style={{ marginBottom: '0' }}>
        <WeeklyChart weeklyData={weekly} />
        <EffortChart progress={progress} />
      </div>

      <div className="section-title" style={{ marginBottom: '0.75rem' }}>Registro reciente</div>

      {/* Date range filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem', padding: '0.875rem 1rem', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
        <label className="form-label" style={{ margin: 0 }}>Desde</label>
        <input type="date" className="form-control" style={{ width: 'auto' }} value={dateRange.from} onChange={(e) => setDateRange((r) => ({ ...r, from: e.target.value }))} />
        <label className="form-label" style={{ margin: 0 }}>Hasta</label>
        <input type="date" className="form-control" style={{ width: 'auto' }} value={dateRange.to} onChange={(e) => setDateRange((r) => ({ ...r, to: e.target.value }))} />
        {isFiltered && (
          <button className="btn btn-sm btn-ghost" onClick={() => setDateRange({ from: '', to: '' })}>Limpiar filtro ✕</button>
        )}
        {isFiltered && (
          <span className="text-xs text-muted">Mostrando del {dateRange.from} al {dateRange.to}</span>
        )}
      </div>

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
                  <td style={{ fontWeight: 500 }}>{p.exerciseName ?? (p.exerciseId ? `Ejercicio #${p.exerciseId}` : '—')}</td>
                  <td>{p.completedSets ?? '—'}</td>
                  <td>{p.completedReps ?? '—'}</td>
                  <td>{p.weightUsed ? `${p.weightUsed} kg` : '—'}</td>
                  <td>
                    <div className="effort-dots">
                      {[1,2,3,4,5,6,7,8,9,10].map((n) => (
                        <div key={n} className={`effort-dot ${n <= (p.effortLevel ?? 0) ? 'active' : ''}`} />
                      ))}
                    </div>
                  </td>
                  <td>
                    <span style={{ color: p.isCompleted ? 'var(--accent)' : 'var(--muted)' }}>
                      {p.isCompleted ? '✓' : '○'}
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
