import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts'
import { useFetch } from '../../hooks/useFetch'
import * as sessionApi from '../../api/sessions'
import * as routineApi from '../../api/routines'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatCard } from '../../components/ui/StatCard'

const minutesBetween = (start, end) => {
  if (!start || !end) return 0
  const ms = new Date(end).getTime() - new Date(start).getTime()
  return ms > 0 ? Math.round(ms / 60000) : 0
}

function groupSessionsByRoutine(sessions, routines) {
  const nameById = new Map((routines ?? []).map((r) => [r.id, r.name]))
  const map = new Map()
  for (const s of sessions ?? []) {
    const key = s.routineId ?? 'sin-rutina'
    const g = map.get(key) ?? {
      routineId: s.routineId ?? null,
      routineName: nameById.get(s.routineId) ?? (s.routineId ? `Rutina #${s.routineId}` : 'Sin rutina'),
      times: 0,
      totalMinutes: 0,
      lastDate: null,
      firstDate: null,
    }
    g.times += 1
    g.totalMinutes += minutesBetween(s.startTime, s.endTime)
    const d = s.sessionDate ?? s.startTime ?? null
    if (d) {
      if (!g.lastDate || new Date(d) > new Date(g.lastDate)) g.lastDate = d
      if (!g.firstDate || new Date(d) < new Date(g.firstDate)) g.firstDate = d
    }
    map.set(key, g)
  }
  return [...map.values()].sort((a, b) => {
    if (!a.lastDate) return 1
    if (!b.lastDate) return -1
    return new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime()
  })
}

export default function RoutineHistoryPage() {
  const { data: sessions, loading: sl, error: se } = useFetch(sessionApi.getMySessions)
  const { data: routines, loading: rl } = useFetch(routineApi.getMyRoutines)

  const grouped = useMemo(
    () => groupSessionsByRoutine(sessions, routines),
    [sessions, routines]
  )

  const stats = useMemo(() => {
    const totalSessions = sessions?.length ?? 0
    const uniqueRoutines = grouped.filter((g) => g.routineId != null).length
    const totalMin = grouped.reduce((acc, g) => acc + g.totalMinutes, 0)
    return { totalSessions, uniqueRoutines, totalMin }
  }, [sessions, grouped])

  if (sl || rl) return <div className="page"><Spinner /></div>
  if (se) return <div className="page"><Alert type="error">Error al cargar el historial.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Historial de Rutinas</h1>
        <Link to="/sessions" className="btn btn-secondary">Ver sesiones</Link>
      </div>

      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <StatCard label="Sesiones totales" value={stats.totalSessions} color="green" icon="🏋️" />
        <StatCard label="Rutinas distintas usadas" value={stats.uniqueRoutines} color="cyan" icon="📋" />
        <StatCard label="Minutos entrenados" value={stats.totalMin || '—'} color="purple" icon="⏱" />
      </div>

      {grouped.length === 0 ? (
        <EmptyState icon="🕘" message="No tienes rutinas registradas todavía." />
      ) : (
        <>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Frecuencia de uso por rutina</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={grouped.slice(0, 8).map((g) => ({
                  name: g.routineName.length > 22 ? `${g.routineName.slice(0, 21)}…` : g.routineName,
                  veces: g.times,
                  minutos: g.totalMinutes,
                }))}
                margin={{ top: 8, right: 8, left: -16, bottom: 24 }}
              >
                <CartesianGrid stroke="rgba(148, 163, 184, 0.18)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} angle={-15} textAnchor="end" axisLine={false} tickLine={false} height={50} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.08)' }} contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="veces" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {grouped.length > 0 && (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Rutina</th>
                <th>Veces entrenada</th>
                <th>Min. totales</th>
                <th>Primera vez</th>
                <th>Última vez</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {grouped.map((g) => (
                <tr key={g.routineId ?? 'sin-rutina'}>
                  <td style={{ fontWeight: 500 }}>{g.routineName}</td>
                  <td>{g.times}</td>
                  <td>{g.totalMinutes || '—'}</td>
                  <td className="text-muted text-sm">
                    {g.firstDate ? new Date(g.firstDate).toLocaleDateString('es-CO') : '—'}
                  </td>
                  <td className="text-muted text-sm">
                    {g.lastDate ? new Date(g.lastDate).toLocaleDateString('es-CO') : '—'}
                  </td>
                  <td>
                    {g.routineId ? (
                      <Link to={`/routines/${g.routineId}`} className="btn btn-sm btn-info">
                        Ver rutina
                      </Link>
                    ) : (
                      <span className="text-muted text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted" style={{ marginTop: '0.5rem' }}>
            Agrupado sobre {stats.totalSessions} sesión(es) registrada(s).
          </p>
        </div>
      )}
    </div>
  )
}
