import { Link } from 'react-router-dom'

const ADMIN_MODULES = [
  { to: '/admin/users',       icon: '👥', title: 'Usuarios',     desc: 'Gestionar usuarios, roles y estado', color: 'mc-green' },
  { to: '/admin/roles',       icon: '🏷️', title: 'Roles',        desc: 'Administrar roles del sistema',     color: 'mc-cyan' },
  { to: '/admin/permissions', icon: '🔑', title: 'Permisos',     desc: 'Ver y editar permisos disponibles', color: 'mc-purple' },
  { to: '/admin/spaces',      icon: '🏟️', title: 'Espacios',     desc: 'Gestionar espacios físicos',        color: 'mc-orange' },
  { to: '/admin/assignments', icon: '🤝', title: 'Asignaciones', desc: 'Asignar entrenadores a usuarios',   color: 'mc-red' },
]

export default function AdminDashboardPage() {
  return (
    <div className="page">
      <div className="page-header">
        <h1>⚙️ Administración</h1>
      </div>
      <div className="grid-auto">
        {ADMIN_MODULES.map((m) => (
          <Link key={m.to} to={m.to} className={`module-card ${m.color}`}>
            <div className="module-card-icon">{m.icon}</div>
            <div className="module-card-title">{m.title}</div>
            <div className="module-card-desc">{m.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  )
}
