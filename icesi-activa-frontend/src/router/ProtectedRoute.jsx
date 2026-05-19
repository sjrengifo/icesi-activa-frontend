import PropTypes from 'prop-types'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Route wrapper that enforces authentication and optional role-based access.
 * @param {string[]} allowedRoles - e.g. ['ROLE_ADMIN', 'ROLE_TRAINER']. Empty means any authenticated user.
 */
export function ProtectedRoute({ allowedRoles = [] }) {
  const { isAuth, user } = useAuth()

  if (!isAuth) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles.length > 0) {
    const userRoles = user?.roles ?? []
    const hasAccess = allowedRoles.some((role) => userRoles.includes(role))
    if (!hasAccess) {
      return <Navigate to="/unauthorized" replace />
    }
  }

  return <Outlet />
}

ProtectedRoute.propTypes = {
  allowedRoles: PropTypes.arrayOf(PropTypes.string),
}
