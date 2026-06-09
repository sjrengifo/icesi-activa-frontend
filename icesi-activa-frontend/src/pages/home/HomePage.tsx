import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as progressApi from '../../api/progress'
import * as sessionApi from '../../api/sessions'
import * as recommendationsApi from '../../api/recommendations'
import { StatCard } from '../../components/ui/StatCard'
import { Spinner } from '../../components/ui/Spinner'
import { timeAgo } from '../../utils/formatDate'

const ROLE_LABEL: Record<string, string> = {
  ROLE_ADMIN: 'Administrador',
  ROLE_TRAINER: 'Entrenador',
  ROLE_STUDENT: 'Estudiante',
  ROLE_EMPLOYEE: 'Colaborador',
}

interface ModuleEntry {
  to: string
  icon: string
  title: string
  desc: string
  color: string
  roles: string[]
}

const ALL_MODULES: ModuleEntry[] = [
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

/**
 * Vitrina TailwindCSS: el HomePage migra todos los inline-styles a
 * utilidades Tailwind, preservando los componentes propios (`StatCard`,
 * `module-card`). El hero, los grids responsivos, el banner de
 * recomendaciones y las últimas sesiones se expresan con utilidades
 * apuntando a nuestros tokens (`bg-card`, `text-muted`, `text-accent`,
 * `rounded-app`, `border-accent2`).
 */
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
    isStudentOrEmployee ? recommendationsApi.getMyUnreadCount : () => Promise.resolve(0),
  )

  const visibleModules = ALL_MODULES.filter(
    (m) => m.roles.length === 0 || m.roles.some((r) => userRoles.includes(r)),
  )

  const unreadRecCount = typeof recCount === 'number'
    ? recCount
    : ((recCount as { count?: number } | null)?.count ?? 0)

  return (
    <div className="page">
      {/* Hero greeting */}
      <div className="hero-greeting">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1>¡Hola, {user?.name?.split(' ')[0]}! 👋</h1>
            <p className="subtitle mt-1">
              {today.charAt(0).toUpperCase() + today.slice(1)}
            </p>
          </div>
          <span className="badge badge-green text-[0.85rem] !px-3.5 !py-1.5">
            {ROLE_LABEL[primaryRole] ?? primaryRole}
          </span>
        </div>
        <p className="mt-4 text-muted">
          Bienvenido a tu plataforma de bienestar universitario. ¿Qué harás hoy?
        </p>
      </div>

      {/* Recommendation banner */}
      {isStudentOrEmployee && unreadRecCount > 0 && (
        <div className="alert alert-info mb-6 flex justify-between items-center">
          <span>💡 Tienes {unreadRecCount} recomendación{unreadRecCount !== 1 ? 'es' : ''} nueva{unreadRecCount !== 1 ? 's' : ''} de tu entrenador.</span>
          <Link to="/recommendations" className="text-accent2 font-semibold whitespace-nowrap ml-4">
            Ver →
          </Link>
        </div>
      )}

      {/* Activity stats */}
      <div className="section-title mb-4">Resumen de actividad</div>
      {sl ? (
        <div className="mb-10"><Spinner /></div>
      ) : (
        <div className="grid-3 mb-10">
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
        <div className="card mb-10 border-l-4 border-l-accent2">
          <h3 className="text-base m-0">📅 Resumen de la semana</h3>
          <div className="flex flex-wrap gap-5 mt-3">
            <span className="text-sm">
              <strong className="text-accent">{weekly.totalRecords}</strong>{' '}
              <span className="text-muted">registro(s) esta semana</span>
            </span>
            <span className="text-sm">
              <strong className="text-accent2">{weekly.completedExercises ?? 0}</strong>{' '}
              <span className="text-muted">completados</span>
            </span>
            {weekly.avgEffortLevel != null && (
              <span className="text-sm">
                ⚡ <strong>{Number(weekly.avgEffortLevel).toFixed(1)}/10</strong>{' '}
                <span className="text-muted">esfuerzo</span>
              </span>
            )}
            <Link to="/progress" className="text-sm text-accent2 font-semibold ml-auto">
              Ver detalle →
            </Link>
          </div>
        </div>
      )}

      {/* Recent sessions */}
      {!rsl && recentSessions && recentSessions.length > 0 && (
        <>
          <div className="section-title mb-4">Últimas sesiones</div>
          <div className="flex flex-col gap-3 mb-10">
            {recentSessions.slice(0, 3).map((s) => (
              <Link
                key={s.id}
                to={`/sessions/${s.id}`}
                className="flex justify-between items-center gap-4 px-6 py-4 bg-card border border-border rounded-app text-text no-underline hover:border-accent transition-colors"
              >
                <span className="font-medium">
                  {s.sessionDate ? new Date(s.sessionDate).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }) : 'Sesión'}
                </span>
                <span className="text-muted text-sm">{timeAgo(s.sessionDate)}</span>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="section-title mb-4">Módulos</div>
      <div className="grid-auto">
        {visibleModules.map((mod) => (
          <Link key={mod.to} to={mod.to} className={`module-card ${mod.color} no-underline`}>
            <div className="module-card-icon">{mod.icon}</div>
            <div className="module-card-title">{mod.title}</div>
            <div className="module-card-desc">{mod.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
