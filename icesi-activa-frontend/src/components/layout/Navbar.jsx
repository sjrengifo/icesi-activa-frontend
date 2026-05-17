import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../ui/Avatar'

const NAV_ITEMS = [
  { to: '/exercises',     label: 'Ejercicios',     roles: [] },
  { to: '/routines',      label: 'Rutinas',         roles: [] },
  { to: '/events',        label: 'Eventos',          roles: [] },
  { to: '/progress',      label: 'Progreso',         roles: [] },
  { to: '/sessions',      label: 'Sesiones',         roles: [] },
  { to: '/messages',      label: 'Mensajes',         roles: [] },
  { to: '/notifications', label: 'Notificaciones',   roles: [] },
  { to: '/reports',       label: 'Reportes',         roles: [] },
  { to: '/trainer',       label: 'Entrenador',       roles: ['ROLE_TRAINER', 'ROLE_ADMIN'] },
  { to: '/admin',         label: 'Admin',            roles: ['ROLE_ADMIN'] },
]

export function Navbar() {
  const { user, logout, isAuth } = useAuth()
  const navigate = useNavigate()

  if (!isAuth) return null

  const userRoles = user?.roles ?? []
  const visibleItems = NAV_ITEMS.filter(
    (item) => item.roles.length === 0 || item.roles.some((r) => userRoles.includes(r))
  )

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="main-nav">
      <NavLink to="/home" className="nav-brand">
        🏋️ Icesi Activa
      </NavLink>

      <div className="nav-links">
        {visibleItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </div>

      <div className="nav-right">
        <span className="nav-user">
          Hola, <strong>{user?.name?.split(' ')[0]}</strong>
        </span>
        <Avatar name={user?.name} size="sm" />
        <button className="btn btn-sm btn-ghost" onClick={handleLogout} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
          Salir
        </button>
      </div>
    </nav>
  )
}
