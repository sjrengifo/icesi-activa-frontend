import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as progressApi from '../../api/progress'
import * as sessionApi from '../../api/sessions'
import * as recommendationsApi from '../../api/recommendations'
import { StatCard } from '../../components/ui/StatCard'
import { Spinner } from '../../components/ui/Spinner'
import { timeAgo } from '../../utils/formatDate'

const ROLE_LABEL = {
  ROLE_ADMIN: 'Administrador',
  ROLE_TRAINER: 'Entrenador',
  ROLE_STUDENT: 'Estudiante',
  ROLE_EMPLOYEE: 'Colaborador',
}

const ALL_MODULES = [
  { to: '/progress',        icon: '📈', title: 'Mi Progreso',       desc: 'Visualiza tu historial y métricas',            color: 'mc-purple', roles: [] },
  { to: '/sessions',        icon: '🏃', title: 'Sesiones',          desc: 'Registra y revisa tus sesiones de entrenamiento', color: 'mc-green', roles: [] },
  { to: '/routines',        icon: '📋', title: 'Rutinas',           desc: 'Gestiona y adopta rutinas de entrenamiento',   color: 'mc-cyan',   roles: [] },
  { to: '/exercises',       icon: '💪', title: 'Ejercicios',       desc: 'Explora el catálogo de ejercicios',             color: 'mc-green',  roles: [] },
  { to: '/events',          icon: '📅', title: 'Eventos',           desc: 'Inscríbete a clases, talleres y torneos',      color: 'mc-orange', roles: [] },
  { to: '/spaces',          icon: '🏟️', title: 'Espacios',          desc: 'Conoce los espacios del campus',              color: 'mc-cyan',   roles: [] },
  { to: '/recommendations', icon: '💡', title: 'Recomendaciones',  desc: 'Recomendaciones de tu entrenador',             color: 'mc-purple', roles: [] },
  { to: '/messages',        icon: '💬', title: 'Mensajes',          desc: 'Comunicación con tu entrenador',               color: 'mc-cyan',   roles: [] },
  { to: '/notifications',   icon: '🔔', title: 'Notificaciones',   desc: 'Alertas y novedades',                          color: 'mc-orange', roles: [] },
  { to: '/reports',         icon: '📄', title: 'Reportes',          desc: 'Descarga reportes de progreso en PDF',         color: 'mc-gray',   roles: [] },
  { to: '/trainer',         icon: '🎯', title: 'Panel Entrenador',  desc: 'Gestiona usuarios asignados',                  color: 'mc-purple', roles: ['ROLE_TRAINER', 'ROLE_ADMIN'] },
  { to: '/admin',           icon: '⚙️', title: 'Administración',   desc: 'Gestión completa del sistema',                 color: 'mc-red',    roles: ['ROLE_ADMIN'] },
]

export default function HomePage() {
  const { user } = useAuth()
  const userRoles = user?.roles ?? []
  const primaryRole = userRoles[0] ?? 'ROLE_STUDENT'
  const today = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
  const isStudentOrEmployee = userRoles.includes('ROLE_STUDENT') || userRoles.includes('ROLE_EMPLOYEE')

  const { data: stats, loading: sl } = useFetch(progressApi.getMyStats)
  const { data: weekly } = useFetch(progressApi.getMyWeekly)
  const { data: recentSessions, loading: rsl } = useFetch(sessionApi.getMyRecentSessions)
  const { data: recCount } = useFetch(
    isStudentOrEmployee ? recommendationsApi.getMyUnreadCount : () => Promise.resolve(0)
  )

  const visibleModules = ALL_MODULES.filter(
    (m) => m.roles.length === 0 || m.roles.some((r) => userRoles.includes(r))
  )

  const unreadRecCount = typeof recCount === 'number' ? recCount : (recCount?.count ?? 0)

  return (
    <div className="page">
      <div className="hero-greeting">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>¡Hola, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="subtitle" style={{ marginTop: '0.3rem' }}>
              {today.charAt(0).toUpperCase() + today.slice(1)}
            </p>
          </div>
          <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
            {ROLE_LABEL[primaryRole] ?? primaryRole}
          </span>
        </div>
        <p style={{ marginTop: '1rem', color: 'var(--muted)' }}>
          Bienvenido a tu plataforma de bienestar universitario. ¿Qué harás hoy?
        </p>
      </div>

      {/* Recommendation banner */}
      {isStudentOrEmployee && unreadRecCount > 0 && (
        <div className="alert alert-info" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>💡 Tienes {unreadRecCount} recomendación{unreadRecCount !== 1 ? 'es' : ''} nueva{unreadRecCount !== 1 ? 's' : ''} de tu entrenador.</span>
          <Link to="/recommendations" style={{ color: 'var(--accent2)', fontWeight: 600, whiteSpace: 'nowrap', marginLeft: '1rem' }}>Ver →</Link>
        </div>
      )}

      {/* Activity stats */}
      <div className="section-title" style={{ marginBottom: '1rem' }}>Resumen de actividad</div>
      {sl ? (
        <div style={{ marginBottom: '2rem' }}><Spinner /></div>
      ) : (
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
      )}

      {/* Weekly summary tile */}
      {weekly && (weekly.totalRecords ?? 0) > 0 && (
        <div className="card" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--accent2)' }}>
          <h3 style={{ fontSize: '1rem', margin: 0 }}>📅 Resumen de la semana</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginTop: '0.6rem' }}>
            <span className="text-sm">
              <strong style={{ color: 'var(--accent)' }}>{weekly.totalRecords}</strong>{' '}
              <span className="text-muted">registro(s) esta semana</span>
            </span>
            <span className="text-sm">
              <strong style={{ color: 'var(--accent2)' }}>{weekly.completedExercises ?? 0}</strong>{' '}
              <span className="text-muted">completados</span>
            </span>
            {weekly.avgEffortLevel != null && (
              <span className="text-sm">
                ⚡ <strong>{Number(weekly.avgEffortLevel).toFixed(1)}/10</strong>{' '}
                <span className="text-muted">esfuerzo</span>
              </span>
            )}
            <Link to="/progress" className="text-sm" style={{ color: 'var(--accent2)', fontWeight: 600, marginLeft: 'auto' }}>Ver detalle →</Link>
          </div>
        </div>
      )}

      {/* Recent sessions */}
      {!rsl && recentSessions && recentSessions.length > 0 && (
        <>
          <div className="section-title" style={{ marginBottom: '1rem' }}>Últimas sesiones</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '2rem' }}>
            {recentSessions.slice(0, 3).map((s) => (
              <Link
                key={s.id}
                to={`/sessions/${s.id}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 1rem',
                  background: 'var(--card)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)',
                  textDecoration: 'none',
                  color: 'var(--text)',
                }}
              >
                <span style={{ fontWeight: 500 }}>
                  {s.sessionDate ? new Date(s.sessionDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }) : 'Sesión'}
                </span>
                <span className="text-muted text-sm">{timeAgo(s.sessionDate)}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="section-title" style={{ marginBottom: '1rem' }}>Módulos</div>
      <div className="grid-auto">
        {visibleModules.map((mod) => (
          <Link key={mod.to} to={mod.to} className={`module-card ${mod.color}`} style={{ textDecoration: 'none' }}>
            <div className="module-card-icon">{mod.icon}</div>
            <div className="module-card-title">{mod.title}</div>
            <div className="module-card-desc">{mod.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
