import { useMemo, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ResponsiveContainer,
  BarChart, Bar,
  LineChart, Line,
  XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, Cell,
} from 'recharts'
import { useFetch } from '../../hooks/useFetch'
import * as usersApi from '../../api/users'
import * as progressApi from '../../api/progress'
import * as routineApi from '../../api/routines'
import * as recsApi from '../../api/recommendations'
import * as sessionApi from '../../api/sessions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { StatCard } from '../../components/ui/StatCard'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { timeAgo } from '../../utils/formatDate'

const DAY_LABEL = {
  MONDAY: 'Lun', TUESDAY: 'Mar', WEDNESDAY: 'Mié',
  THURSDAY: 'Jue', FRIDAY: 'Vie', SATURDAY: 'Sáb', SUNDAY: 'Dom',
}

const CHART = {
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

// Period presets ────────────────────────────────────────────────────────────
const startOfWeekDate = () => {
  const d = new Date()
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  d.setHours(0, 0, 0, 0)
  return d
}
const startOfMonthDate = () => {
  const d = new Date()
  return new Date(d.getFullYear(), d.getMonth(), 1)
}
const daysAgoDate = (n) => {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(0, 0, 0, 0)
  return d
}
const PERIODS = [
  { value: 'all', label: 'Todo', from: null },
  { value: 'week', label: 'Esta semana', from: startOfWeekDate },
  { value: 'month', label: 'Este mes', from: startOfMonthDate },
  { value: '3months', label: 'Últimos 3 meses', from: () => daysAgoDate(90) },
]

// Group helpers ─────────────────────────────────────────────────────────────
function groupByExercise(progress) {
  const map = new Map()
  for (const p of progress ?? []) {
    const key = p.exerciseId ?? p.exerciseName
    if (key == null) continue
    const g = map.get(key) ?? {
      exerciseId: p.exerciseId,
      exerciseName: p.exerciseName ?? `Ejercicio #${p.exerciseId}`,
      count: 0, completedCount: 0,
    }
    g.count += 1
    if (p.isCompleted) g.completedCount += 1
    map.set(key, g)
  }
  return [...map.values()].sort((a, b) => b.count - a.count)
}

function groupByWeek(progress) {
  const map = new Map()
  for (const p of progress ?? []) {
    const d = p.sessionDate ?? p.recordDate ?? null
    if (!d) continue
    const dt = new Date(d)
    if (Number.isNaN(dt.getTime())) continue
    const monday = new Date(dt)
    monday.setDate(dt.getDate() - ((dt.getDay() + 6) % 7))
    monday.setHours(0, 0, 0, 0)
    const key = monday.toISOString().slice(0, 10)
    const cur = map.get(key) ?? { week: key, registros: 0, completados: 0 }
    cur.registros += 1
    if (p.isCompleted) cur.completados += 1
    map.set(key, cur)
  }
  return [...map.values()]
    .sort((a, b) => a.week.localeCompare(b.week))
    .map((d) => ({
      week: new Date(d.week).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' }),
      registros: d.registros,
      completados: d.completados,
    }))
}

function effortDistribution(progress) {
  const withEffort = (progress ?? []).filter((p) => p.effortLevel != null)
  return Array.from({ length: 10 }, (_, i) => ({
    level: i + 1,
    count: withEffort.filter((p) => p.effortLevel === i + 1).length,
  }))
}

export default function TrainerUserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [period, setPeriod] = useState('month')

  const { data: user, loading: ul, error: ue } = useFetch(() => usersApi.getUserById(id), [id])
  const { data: stats, loading: sl } = useFetch(() => progressApi.getUserStats(id), [id])
  const { data: weekly, loading: wl } = useFetch(() => progressApi.getUserWeekly(id), [id])
  const { data: progressAll, loading: pl } = useFetch(() => progressApi.getUserProgress(id), [id])
  const { data: sessions, loading: ssl } = useFetch(() => sessionApi.getUserSessions(id), [id])
  const { data: routines, loading: rl } = useFetch(() => routineApi.getUserRoutines(id), [id])
  const { data: recs, loading: rcl } = useFetch(() => recsApi.getUserRecommendations(id), [id])

  // Filtrado client-side por periodo (el backend no expone /user/{id}/range).
  const fromDate = useMemo(() => {
    const p = PERIODS.find((x) => x.value === period)
    return p?.from ? p.from() : null
  }, [period])

  const progress = useMemo(() => {
    if (!fromDate) return progressAll ?? []
    return (progressAll ?? []).filter((p) => {
      if (!p.sessionDate) return true   // mantener registros antiguos sin fecha
      return new Date(p.sessionDate) >= fromDate
    })
  }, [progressAll, fromDate])

  const grouped = useMemo(() => groupByExercise(progress), [progress])
  const weeklyEvo = useMemo(() => groupByWeek(progress), [progress])
  const effortData = useMemo(() => effortDistribution(progress), [progress])

  const completedCount = progress.filter((p) => p.isCompleted).length
  const completionRate = progress.length > 0
    ? Math.round((completedCount / progress.length) * 100)
    : 0
  const topExercise = grouped[0]

  const recentSessions = (sessions ?? [])
    .slice()
    .sort((a, b) => new Date(b.sessionDate ?? b.startTime ?? 0).getTime() - new Date(a.sessionDate ?? a.startTime ?? 0).getTime())
    .slice(0, 5)

  const loading = ul || sl || wl || pl || ssl || rl || rcl
  if (loading) return <div className="page"><Spinner /></div>
  if (ue) return <div className="page"><Alert type="error">No se pudo cargar el perfil del usuario.</Alert></div>
  if (!user) return null

  return (
    <div className="page">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>

      {/* Perfil */}
      <div className="card card-lg" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Avatar name={user.name} size="lg" imageUrl={user.profilePicture} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ fontSize: '1.5rem' }}>{user.name}</h1>
            <p className="text-muted">{user.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Link to={`/trainer/recommendations/new?userId=${id}`} className="btn btn-primary">
              💡 Nueva recomendación
            </Link>
            <Link to="/messages" className="btn btn-secondary">💬 Mensaje</Link>
          </div>
        </div>
      </div>

      {/* Stats globales (histórico) */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Total sesiones" value={stats?.totalSessions ?? 0} color="green" icon="🏃" />
        <StatCard label="Ejercicios completados" value={stats?.completedExercises ?? 0} color="cyan" icon="💪" />
        <StatCard
          label="Esfuerzo promedio"
          value={stats?.avgEffortLevel != null ? `${Number(stats.avgEffortLevel).toFixed(1)}/10` : '—'}
          color="purple"
          icon="⚡"
        />
      </div>

      {/* Selector de periodo + sub-stats del periodo */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', margin: 0 }}>📊 Progreso del alumno</h3>
            <p className="text-xs text-muted" style={{ margin: '0.2rem 0 0' }}>
              Filtra por periodo para ver registros, esfuerzo y evolución.
            </p>
          </div>
          <div style={{ display: 'inline-flex', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '3px', gap: '3px' }}>
            {PERIODS.map((p) => (
              <button
                key={p.value}
                className={`btn btn-sm ${period === p.value ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
          <span className="text-sm text-muted">
            Registros: <strong style={{ color: 'var(--text)' }}>{progress.length}</strong>
          </span>
          <span className="text-sm text-muted">
            Completados: <strong style={{ color: 'var(--accent)' }}>{completedCount}</strong>
          </span>
          <span className="text-sm text-muted">
            Tasa de finalización: <strong style={{ color: 'var(--accent2)' }}>{completionRate}%</strong>
          </span>
          {topExercise && (
            <span className="text-sm text-muted">
              Top ejercicio: <strong>{topExercise.exerciseName}</strong> ({topExercise.count})
            </span>
          )}
        </div>
      </div>

      {/* Charts */}
      <div className="grid-2" style={{ marginBottom: '0' }}>
        {/* Weekly day-of-week (histórico, viene del endpoint /user/{id}/weekly) */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Semana actual por día</h3>
          {!weekly?.byDayOfWeek ? (
            <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '1rem 0' }}>
              Sin datos de la semana.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={Object.entries(weekly.byDayOfWeek).map(([day, value]) => ({
                  day: DAY_LABEL[day] ?? day,
                  registros: Number(value) || 0,
                }))}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="day" tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="registros" fill={CHART.primary} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Effort distribution (periodo seleccionado) */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Distribución de esfuerzo</h3>
          {progress.filter((p) => p.effortLevel != null).length === 0 ? (
            <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '1rem 0' }}>
              Sin niveles de esfuerzo registrados.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={effortData} layout="vertical" margin={{ top: 4, right: 16, left: -8, bottom: 0 }}>
                <CartesianGrid stroke={CHART.grid} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="level" type="category" tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} width={28} />
                <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} formatter={(v) => [v, 'registros']} labelFormatter={(l) => `Nivel ${l}`} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {effortData.map((d) => <Cell key={d.level} fill={EFFORT_COLOR(d.level)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Evolución semanal (líneas) */}
      {weeklyEvo.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Evolución por semana</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={weeklyEvo} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="week" tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="registros" stroke={CHART.primary} strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="completados" stroke={CHART.secondary} strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top ejercicios entrenados */}
      {grouped.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Top ejercicios entrenados</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={grouped.slice(0, 8).map((g) => ({
                name: g.exerciseName.length > 18 ? `${g.exerciseName.slice(0, 17)}…` : g.exerciseName,
                veces: g.count,
                completados: g.completedCount,
              }))}
              margin={{ top: 8, right: 8, left: -16, bottom: 24 }}
            >
              <CartesianGrid stroke={CHART.grid} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: CHART.axis, fontSize: 11 }} angle={-20} textAnchor="end" axisLine={false} tickLine={false} height={50} interval={0} />
              <YAxis allowDecimals={false} tick={{ fill: CHART.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(6, 182, 212, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="veces" fill={CHART.secondary} radius={[6, 6, 0, 0]} />
              <Bar dataKey="completados" fill={CHART.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Últimas sesiones */}
      <div className="section-title" style={{ marginBottom: '1rem' }}>Últimas sesiones</div>
      {recentSessions.length === 0 ? (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <EmptyState icon="🏋️" message="Sin sesiones registradas." />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {recentSessions.map((s) => (
            <Link
              key={s.id}
              to={`/sessions/${s.id}`}
              className="card"
              style={{ textDecoration: 'none', color: 'var(--text)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}
            >
              <span style={{ fontWeight: 500 }}>
                {s.sessionDate
                  ? new Date(s.sessionDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short' })
                  : 'Sesión'}
              </span>
              <span className="text-muted text-sm">{timeAgo(s.sessionDate ?? s.startTime)}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Rutinas (clickeables) */}
      <div className="section-title" style={{ marginBottom: '1rem' }}>Rutinas</div>
      {routines?.length === 0 ? (
        <div className="card" style={{ marginBottom: '1.5rem' }}><EmptyState icon="📋" message="Sin rutinas activas." /></div>
      ) : (
        <div className="grid-auto" style={{ marginBottom: '1.5rem' }}>
          {(routines ?? []).map((r) => (
            <Link
              key={r.id}
              to={`/routines/${r.id}`}
              className="card"
              style={{
                textDecoration: 'none',
                color: 'var(--text)',
                display: 'flex',
                gap: '0.6rem',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: '1.25rem' }}>📋</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{r.name ?? r.routineName}</div>
                <div className="text-xs text-muted">Click para ver ejercicios →</div>
              </div>
              {(r.template ?? r.isTemplate) && <Badge color="purple">Plantilla</Badge>}
            </Link>
          ))}
        </div>
      )}

      {/* Recomendaciones enviadas */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="section-title">Recomendaciones enviadas</div>
        <Link to={`/trainer/recommendations/new?userId=${id}`} className="btn btn-sm btn-primary">+ Nueva</Link>
      </div>

      {recs?.length === 0 ? (
        <EmptyState icon="💡" message="No has enviado recomendaciones a este usuario." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(recs ?? []).map((rec) => {
            const isRead = !!(rec.readFlag ?? rec.read ?? rec.isRead)
            return (
              <div key={rec.id} className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.5rem' }}>💡</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.95rem' }}>{rec.recommendationTitle ?? rec.title}</h4>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <Badge color="blue">{rec.recommendationType ?? rec.type}</Badge>
                      <Badge color={isRead ? 'green' : 'orange'}>{isRead ? 'Leída' : 'Sin leer'}</Badge>
                    </div>
                  </div>
                  <p className="text-muted text-sm" style={{ marginTop: '0.25rem' }}>
                    {rec.recommendationContent ?? rec.content}
                  </p>
                  <p className="text-xs text-muted" style={{ marginTop: '0.4rem' }}>
                    Enviada {timeAgo(rec.recommendationDate ?? rec.date)}
                    {isRead && rec.readDate && ` · leída ${timeAgo(rec.readDate)}`}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
