import PropTypes from 'prop-types'
import { useState, useCallback, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, Cell,
} from 'recharts'
import { useFetch } from '../../hooks/useFetch'
import * as progressApi from '../../api/progress'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'

/** Agrupa los registros por ejercicio y calcula promedios + conteos. */
function groupByExercise(progress) {
  const map = new Map()
  for (const p of progress ?? []) {
    const key = p.exerciseId ?? p.exerciseName
    if (key == null) continue
    const g = map.get(key) ?? {
      exerciseId: p.exerciseId,
      exerciseName: p.exerciseName ?? `Ejercicio #${p.exerciseId}`,
      count: 0, completedCount: 0,
      sumSets: 0, nSets: 0,
      sumReps: 0, nReps: 0,
      sumWeight: 0, nWeight: 0,
      sumEffort: 0, nEffort: 0,
    }
    g.count += 1
    if (p.isCompleted) g.completedCount += 1
    if (p.completedSets != null)  { g.sumSets += Number(p.completedSets);  g.nSets += 1 }
    if (p.completedReps != null)  { g.sumReps += Number(p.completedReps);  g.nReps += 1 }
    if (p.weightUsed != null)     { g.sumWeight += Number(p.weightUsed);   g.nWeight += 1 }
    if (p.effortLevel != null)    { g.sumEffort += Number(p.effortLevel);  g.nEffort += 1 }
    map.set(key, g)
  }
  const avg = (s, n) => (n > 0 ? s / n : null)
  return [...map.values()]
    .map((g) => ({
      exerciseId: g.exerciseId,
      exerciseName: g.exerciseName,
      count: g.count,
      completedCount: g.completedCount,
      avgSets: avg(g.sumSets, g.nSets),
      avgReps: avg(g.sumReps, g.nReps),
      avgWeight: avg(g.sumWeight, g.nWeight),
      avgEffort: avg(g.sumEffort, g.nEffort),
    }))
    .sort((a, b) => b.count - a.count)
}

const fmt = (v, digits = 1) => (v == null ? '—' : Number(v).toFixed(digits))

const DAY_LABEL = {
  MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié',
  THURSDAY: 'Jue', FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom',
}

const CHART_COLORS = {
  primary: '#10b981',
  secondary: '#06b6d4',
  axis: '#94a3b8',
  grid: 'rgba(148, 163, 184, 0.18)',
}

const EFFORT_COLOR = (level) => {
  if (level <= 3) return '#10b981'
  if (level <= 6) return '#06b6d4'
  if (level <= 8) return '#f59e0b'
  return '#ef4444'
}

/** Sessions by day of week — recharts BarChart. */
function WeeklyChart({ weeklyData }) {
  if (!weeklyData?.byDayOfWeek) return null

  const data = Object.entries(weeklyData.byDayOfWeek).map(([day, value]) => ({
    day: DAY_LABEL[day] ?? day,
    registros: Number(value) || 0,
  }))
  const isEmpty = data.every((d) => d.registros === 0)

  const weekRange = weeklyData.weekStart && weeklyData.weekEnd
    ? `${weeklyData.weekStart} → ${weeklyData.weekEnd}`
    : ''

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h3 style={{ fontSize: '1rem', margin: 0 }}>Registros de ejercicio — semana actual</h3>
        {weekRange && <span className="text-xs text-muted">{weekRange}</span>}
      </div>

      {isEmpty ? (
        <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '1rem 0' }}>
          Sin registros esta semana
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
            <XAxis dataKey="day" tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="registros" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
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

/** Effort level distribution (1–10) — recharts horizontal BarChart with per-bar color. */
function EffortChart({ progress }) {
  if (!progress || progress.length === 0) return null

  const withEffort = progress.filter((p) => p.effortLevel != null)
  if (withEffort.length === 0) return null

  const data = Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    count: withEffort.filter((p) => p.effortLevel === i + 1).length,
  }))

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Distribución de esfuerzo (histórico)</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: -8, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="level" type="category" tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
          <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v) => [v, 'registros']} labelFormatter={(l) => `Nivel ${l}`} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]}>
            {data.map((d) => (
              <Cell key={d.level} fill={EFFORT_COLOR(d.level)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
        Basado en {withEffort.length} registro(s) con nivel de esfuerzo registrado
      </p>
    </div>
  )
}

/** Exercise frequency — top 8 most-trained exercises. */
function ExerciseFrequencyChart({ grouped }) {
  if (!grouped || grouped.length === 0) return null

  const data = grouped.slice(0, 8).map((g) => ({
    name: g.exerciseName.length > 18 ? `${g.exerciseName.slice(0, 17)}…` : g.exerciseName,
    veces: g.count,
    completados: g.completedCount,
  }))

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Top ejercicios entrenados</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 24 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="name" tick={{ fill: CHART_COLORS.axis, fontSize: 11 }} angle={-20} textAnchor="end" axisLine={false} tickLine={false} height={50} interval={0} />
          <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: 'rgba(6, 182, 212, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="veces" fill={CHART_COLORS.secondary} radius={[6, 6, 0, 0]} />
          <Bar dataKey="completados" fill={CHART_COLORS.primary} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Line chart — records per week within the selected period. */
function MonthlyChart({ progress }) {
  if (!progress || progress.length === 0) return null

  // Group by ISO week (Mon as start)
  const byWeek = new Map()
  for (const p of progress) {
    const d = p.sessionDate ?? p.recordDate ?? p.createdAt
    if (!d) continue
    const dt = new Date(d)
    if (Number.isNaN(dt.getTime())) continue
    const monday = new Date(dt)
    const day = (dt.getDay() + 6) % 7  // 0 = Mon
    monday.setDate(dt.getDate() - day)
    const key = monday.toISOString().slice(0, 10)
    const cur = byWeek.get(key) ?? { week: key, registros: 0, completados: 0, sumEffort: 0, nEffort: 0 }
    cur.registros += 1
    if (p.isCompleted) cur.completados += 1
    if (p.effortLevel != null) { cur.sumEffort += Number(p.effortLevel); cur.nEffort += 1 }
    byWeek.set(key, cur)
  }
  if (byWeek.size === 0) return null

  const data = [...byWeek.values()]
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((d) => ({
      week: new Date(d.week).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }),
      registros: d.registros,
      completados: d.completados,
      esfuerzo: d.nEffort > 0 ? Number((d.sumEffort / d.nEffort).toFixed(1)) : null,
    }))

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Evolución por semana</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="week" tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="registros" stroke={CHART_COLORS.primary} strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="completados" stroke={CHART_COLORS.secondary} strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

WeeklyChart.propTypes = { weeklyData: PropTypes.object }
EffortChart.propTypes = { progress: PropTypes.array }
ExerciseFrequencyChart.propTypes = { grouped: PropTypes.array }
MonthlyChart.propTypes = { progress: PropTypes.array }

// Period presets
const todayStr = () => new Date().toISOString().slice(0, 10)
const daysAgoStr = (n) => {
  const d = new Date(); d.setDate(d.getDate() - n)
  return d.toISOString().slice(0, 10)
}
const startOfWeekStr = () => {
  const d = new Date()
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  return d.toISOString().slice(0, 10)
}
const startOfMonthStr = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10)
}

const PERIODS = [
  { value: 'all', label: 'Todo' },
  { value: 'week', label: 'Esta semana', from: startOfWeekStr, to: todayStr },
  { value: 'month', label: 'Este mes', from: startOfMonthStr, to: todayStr },
  { value: '3months', label: 'Últimos 3 meses', from: () => daysAgoStr(90), to: todayStr },
]

function InsightsCard({ progress, grouped, stats }) {
  const total = progress?.length ?? 0
  if (total === 0) return null

  const topExercise = grouped[0]
  const completedRate = total > 0
    ? Math.round(((progress.filter((p) => p.isCompleted).length) / total) * 100)
    : 0
  const effortAvg = stats?.avgEffortLevel != null
    ? Number(stats.avgEffortLevel).toFixed(1)
    : null

  const insights = []
  insights.push(`💪 Registraste <strong>${total}</strong> ejercicio(s) en el periodo seleccionado.`)
  if (topExercise) {
    insights.push(`🏆 Ejercicio más frecuente: <strong>${topExercise.exerciseName}</strong> (${topExercise.count} veces).`)
  }
  insights.push(`✅ Tasa de finalización: <strong>${completedRate}%</strong>.`)
  if (effortAvg) {
    insights.push(`⚡ Esfuerzo promedio histórico: <strong>${effortAvg} / 10</strong>.`)
  }

  return (
    <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent)' }}>
      <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>📈 Insights</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {insights.map((html, i) => (
          <li key={i} className="text-sm" dangerouslySetInnerHTML={{ __html: html }} />
        ))}
      </ul>
    </div>
  )
}
InsightsCard.propTypes = {
  progress: PropTypes.array,
  grouped: PropTypes.array,
  stats: PropTypes.object,
}

export default function ProgressPage() {
  const [period, setPeriod] = useState('all')
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [viewMode, setViewMode] = useState('grouped') // 'grouped' | 'detail'

  // Resolve effective date range
  const effective = useMemo(() => {
    if (period === 'all') {
      return { from: dateRange.from, to: dateRange.to }
    }
    const p = PERIODS.find((x) => x.value === period)
    return { from: p.from(), to: p.to() }
  }, [period, dateRange.from, dateRange.to])

  const progressFn = useCallback(() => {
    if (effective.from && effective.to) {
      return progressApi.getMyRange(effective.from, effective.to)
    }
    return progressApi.getMyProgress()
  }, [effective.from, effective.to])

  const { data: stats, loading: sl, error: se } = useFetch(progressApi.getMyStats)
  const { data: weekly, loading: wl } = useFetch(progressApi.getMyWeekly)
  const { data: progress, loading: pl, error: pe } = useFetch(progressFn, [progressFn])

  const grouped = useMemo(() => groupByExercise(progress), [progress])
  const isFiltered = !!(effective.from && effective.to)

  if (sl || wl || pl) return <div className="page"><Spinner /></div>
  if (se || pe) return <div className="page"><Alert type="error">Error al cargar el progreso.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Mi Progreso</h1>
          <p className="text-muted text-sm">Métricas, evolución por semana e insights de tu entrenamiento.</p>
        </div>
      </div>

      {/* Period selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <span className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', marginRight: '0.25rem' }}>
          Periodo
        </span>
        {PERIODS.map((p) => (
          <button
            key={p.value}
            className={`btn btn-sm ${period === p.value ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setPeriod(p.value); if (p.value !== 'all') setDateRange({ from: '', to: '' }) }}
          >
            {p.label}
          </button>
        ))}
        {isFiltered && period !== 'all' && (
          <span className="text-xs text-muted">{effective.from} → {effective.to}</span>
        )}
      </div>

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

      <InsightsCard progress={progress} grouped={grouped} stats={stats} />

      <div className="grid-2" style={{ marginBottom: '0' }}>
        <WeeklyChart weeklyData={weekly} />
        <EffortChart progress={progress} />
      </div>

      <MonthlyChart progress={progress} />

      <ExerciseFrequencyChart grouped={grouped} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <div className="section-title" style={{ margin: 0 }}>
            {viewMode === 'grouped' ? '📊 Promedios por ejercicio' : '📋 Registro detallado'}
          </div>
          <p className="text-xs text-muted" style={{ margin: '0.2rem 0 0' }}>
            {viewMode === 'grouped'
              ? 'Cada ejercicio aparece una sola vez con el promedio de tus registros.'
              : 'Lista cronológica de cada registro individual.'}
          </p>
        </div>
        <div role="tablist" aria-label="Modo de vista" style={{ display: 'inline-flex', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '3px', gap: '3px' }}>
          <button
            role="tab"
            aria-selected={viewMode === 'grouped'}
            className={`btn btn-sm ${viewMode === 'grouped' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('grouped')}
          >
            Promedios
          </button>
          <button
            role="tab"
            aria-selected={viewMode === 'detail'}
            className={`btn btn-sm ${viewMode === 'detail' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('detail')}
          >
            Detalle
          </button>
        </div>
      </div>

      {/* Manual date range filter (sólo cuando "Todo" está activo) */}
      {period === 'all' && (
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
      )}

      {!progress || progress.length === 0 ? (
        <EmptyState icon="📈" message="No tienes registros de progreso aún." />
      ) : viewMode === 'grouped' ? (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Ejercicio</th>
                <th>Veces</th>
                <th>Series prom.</th>
                <th>Reps prom.</th>
                <th>Peso prom.</th>
                <th>Esfuerzo prom.</th>
                <th>Completado</th>
              </tr>
            </thead>
            <tbody>
              {grouped.map((g) => (
                <tr key={g.exerciseId ?? g.exerciseName}>
                  <td style={{ fontWeight: 500 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span>{g.exerciseName}</span>
                      <span className="badge badge-blue" title="Veces registrado en el rango">× {g.count}</span>
                    </div>
                  </td>
                  <td>{g.count}</td>
                  <td>{fmt(g.avgSets)}</td>
                  <td>{fmt(g.avgReps)}</td>
                  <td>{g.avgWeight != null ? `${fmt(g.avgWeight)} kg` : '—'}</td>
                  <td>{g.avgEffort != null ? `${fmt(g.avgEffort)} / 10` : '—'}</td>
                  <td>
                    <span style={{ color: g.completedCount === g.count ? 'var(--accent)' : 'var(--muted)' }}>
                      {g.completedCount}/{g.count}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
            Promedios calculados sobre {progress.length} registro(s) en el rango activo.
          </p>
        </div>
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
