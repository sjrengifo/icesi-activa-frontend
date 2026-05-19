import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as usersApi from '../../api/users'
import * as rolesApi from '../../api/roles'
import * as spacesApi from '../../api/spaces'
import * as assignmentsApi from '../../api/assignments'
import { StatCard } from '../../components/ui/StatCard'
import { Spinner } from '../../components/ui/Spinner'

const ADMIN_MODULES = [
  { to: '/admin/users',       icon: '👥', title: 'Usuarios',     desc: 'Gestionar usuarios, roles y estado', color: 'mc-green' },
  { to: '/admin/roles',       icon: '🏷️', title: 'Roles',        desc: 'Administrar roles del sistema',     color: 'mc-cyan' },
  { to: '/admin/permissions', icon: '🔑', title: 'Permisos',     desc: 'Ver y editar permisos disponibles', color: 'mc-purple' },
  { to: '/admin/spaces',      icon: '🏟️', title: 'Espacios',     desc: 'Gestionar espacios físicos',        color: 'mc-orange' },
  { to: '/admin/assignments', icon: '🤝', title: 'Asignaciones', desc: 'Asignar entrenadores a usuarios',   color: 'mc-red' },
]

export default function AdminDashboardPage() {
  const { data: users, loading: ul } = useFetch(usersApi.getActiveUsers)
  const { data: roles, loading: rl } = useFetch(rolesApi.getRoles)
  const { data: spaces, loading: sl } = useFetch(spacesApi.getSpaces)
  const { data: assignments, loading: al } = useFetch(assignmentsApi.getAssignments)

  const statsLoading = ul || rl || sl || al
  const activeAssignments = (assignments ?? []).filter((a) => a.active ?? a.isActive)

  return (
    <div className="page">
      <div className="page-header">
        <h1>⚙️ Administración</h1>
      </div>

      {statsLoading ? (
        <div style={{ marginBottom: '2rem' }}><Spinner /></div>
      ) : (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          <StatCard label="Usuarios activos" value={(users ?? []).length} color="green" icon="👥" />
          <StatCard label="Roles configurados" value={(roles ?? []).length} color="cyan" icon="🏷️" />
          <StatCard label="Espacios" value={(spaces ?? []).length} color="orange" icon="🏟️" />
          <StatCard label="Asignaciones activas" value={activeAssignments.length} color="purple" icon="🤝" />
        </div>
      )}

      <div className="section-title" style={{ marginBottom: '1rem' }}>Módulos de administración</div>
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
