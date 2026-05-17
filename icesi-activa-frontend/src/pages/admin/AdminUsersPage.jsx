import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as usersApi from '../../api/users'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Avatar } from '../../components/ui/Avatar'
import { SearchBar } from '../../components/forms/SearchBar'
import { EmptyState } from '../../components/ui/EmptyState'

const ROLE_COLORS = { ROLE_ADMIN: 'red', ROLE_TRAINER: 'purple', ROLE_STUDENT: 'blue', ROLE_EMPLOYEE: 'orange' }
const ROLE_LABELS = { ROLE_ADMIN: 'Admin', ROLE_TRAINER: 'Entrenador', ROLE_STUDENT: 'Estudiante', ROLE_EMPLOYEE: 'Colaborador' }

export default function AdminUsersPage() {
  const { data: users, loading, error, refetch } = useFetch(usersApi.getUsers)
  const [search, setSearch] = useState('')
  const [toggling, setToggling] = useState(null)

  const filtered = (users ?? []).filter((u) =>
    (u.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const handleToggleActive = async (u) => {
    setToggling(u.id)
    try {
      if (u.active) {
        await usersApi.deleteUser(u.id)
      } else {
        await usersApi.activateUser(u.id)
      }
      refetch()
    } finally {
      setToggling(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar usuarios.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gestión de Usuarios</h1>
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre o email..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="👥" message="No se encontraron usuarios." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Roles</th>
                <th>Estado</th>
                <th>Registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => {
                const roles = u.roles ?? []
                return (
                  <tr key={u.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Avatar name={u.name} size="sm" imageUrl={u.profilePicture} />
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{u.name}</div>
                          <div className="text-muted text-xs">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                        {roles.map((r) => {
                          const rName = r.name ?? r
                          return <Badge key={rName} color={ROLE_COLORS[rName] ?? 'gray'}>{ROLE_LABELS[rName] ?? rName}</Badge>
                        })}
                      </div>
                    </td>
                    <td><Badge color={u.active ? 'green' : 'red'}>{u.active ? 'Activo' : 'Inactivo'}</Badge></td>
                    <td className="text-muted text-sm">
                      {u.registrationDate ? new Date(u.registrationDate).toLocaleDateString('es-CO') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/admin/users/${u.id}`} className="btn btn-sm btn-info">Ver</Link>
                        <button
                          className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => handleToggleActive(u)}
                          disabled={toggling === u.id}
                        >
                          {toggling === u.id ? '...' : u.active ? 'Desactivar' : 'Activar'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
