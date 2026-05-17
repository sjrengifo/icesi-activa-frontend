import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const ROLE_LABEL = {
  ROLE_ADMIN: 'Administrador',
  ROLE_TRAINER: 'Entrenador',
  ROLE_STUDENT: 'Estudiante',
  ROLE_EMPLOYEE: 'Colaborador',
}

const ALL_MODULES = [
  { to: '/exercises',     icon: '💪', title: 'Ejercicios',       desc: 'Explora el catálogo de ejercicios',             color: 'mc-green',  roles: [] },
  { to: '/routines',      icon: '📋', title: 'Rutinas',           desc: 'Gestiona y adopta rutinas de entrenamiento',   color: 'mc-cyan',   roles: [] },
  { to: '/events',        icon: '📅', title: 'Eventos',           desc: 'Inscríbete a clases, talleres y torneos',      color: 'mc-orange', roles: [] },
  { to: '/progress',      icon: '📈', title: 'Mi Progreso',       desc: 'Visualiza tu historial y métricas',            color: 'mc-purple', roles: [] },
  { to: '/sessions',      icon: '🏃', title: 'Sesiones',          desc: 'Registra y revisa tus sesiones de entrenamiento', color: 'mc-green', roles: [] },
  { to: '/messages',      icon: '💬', title: 'Mensajes',          desc: 'Comunicación con tu entrenador',               color: 'mc-cyan',   roles: [] },
  { to: '/notifications', icon: '🔔', title: 'Notificaciones',    desc: 'Alertas y novedades',                          color: 'mc-orange', roles: [] },
  { to: '/reports',       icon: '📄', title: 'Reportes',          desc: 'Descarga reportes de progreso en PDF',         color: 'mc-gray',   roles: [] },
  { to: '/trainer',       icon: '🎯', title: 'Panel Entrenador',  desc: 'Gestiona usuarios asignados',                  color: 'mc-purple', roles: ['ROLE_TRAINER', 'ROLE_ADMIN'] },
  { to: '/admin',         icon: '⚙️', title: 'Administración',   desc: 'Gestión completa del sistema',                 color: 'mc-red',    roles: ['ROLE_ADMIN'] },
]

export default function HomePage() {
  const { user } = useAuth()
  const userRoles = user?.roles ?? []
  const primaryRole = userRoles[0] ?? 'ROLE_STUDENT'
  const today = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })

  const visibleModules = ALL_MODULES.filter(
    (m) => m.roles.length === 0 || m.roles.some((r) => userRoles.includes(r))
  )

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
