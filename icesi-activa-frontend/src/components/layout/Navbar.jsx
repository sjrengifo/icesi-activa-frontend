import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../ui/Avatar'
import { useUnreadCounts } from '../../hooks/useUnreadCounts'

const NAV_ITEMS = [
  { to: '/exercises',       label: 'Ejercicios',      roles: [] },
  { to: '/routines',        label: 'Rutinas',          roles: [] },
  { to: '/events',          label: 'Eventos',           roles: [] },
  { to: '/spaces',          label: 'Espacios',          roles: [] },
  { to: '/progress',        label: 'Progreso',          roles: [] },
  { to: '/sessions',        label: 'Sesiones',          roles: [] },
  { to: '/routines/history', label: 'Historial',        roles: [] },
  { to: '/recommendations', label: 'Recomendaciones',  roles: [] },
  { to: '/messages',        label: 'Mensajes',          roles: [], badge: 'msg' },
  { to: '/notifications',   label: 'Notificaciones',   roles: [], badge: 'notif' },
  { to: '/reports',         label: 'Reportes',          roles: [] },
  { to: '/trainer',         label: 'Entrenador',        roles: ['ROLE_TRAINER', 'ROLE_ADMIN'] },
  { to: '/trainer/recommendations/mine', label: 'Mis recomendaciones', roles: ['ROLE_TRAINER', 'ROLE_ADMIN'] },
  { to: '/admin',           label: 'Admin',             roles: ['ROLE_ADMIN'] },
]

export function Navbar() {
  const { user, logout, isAuth } = useAuth()
  const navigate = useNavigate()
  const { msgCount, notifCount } = useUnreadCounts()
  const [menuOpen, setMenuOpen] = useState(false)

  if (!isAuth) return null

  const userRoles = user?.roles ?? []
  const visibleItems = NAV_ITEMS.filter(
    (item) => item.roles.length === 0 || item.roles.some((r) => userRoles.includes(r))
  )

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getBadgeCount = (badge) => {
    if (badge === 'msg') return msgCount
    if (badge === 'notif') return notifCount
    return 0
  }

  return (
    <nav className="main-nav">
      <NavLink to="/home" className="nav-brand">
        🏋️ Icesi Activa
      </NavLink>

      <div className={`nav-links${menuOpen ? ' nav-links-open' : ''}`}>
        {visibleItems.map((item) => {
          const count = item.badge ? getBadgeCount(item.badge) : 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <span style={{ position: 'relative' }}>
                {item.label}
                {count > 0 && (
                  <span className="nav-badge">{count > 9 ? '9+' : count}</span>
                )}
              </span>
            </NavLink>
          )
        })}
      </div>

      <div className="nav-right">
        <span className="nav-user nav-user-hide">
          Hola, <strong>{user?.name?.split(' ')[0]}</strong>
        </span>
        <Avatar name={user?.name} size="sm" />
        <button className="btn btn-sm btn-ghost" onClick={handleLogout} style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
          Salir
        </button>
        <button
          className="nav-hamburger"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Menú"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  )
}
