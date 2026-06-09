import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as usersApi from '../../api/users'
import * as rolesApi from '../../api/roles'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'

export default function AdminUserDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: user, loading, error, refetch } = useFetch(() => usersApi.getUserById(id), [id])
  const { data: allRoles } = useFetch(rolesApi.getRoles)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [assigning, setAssigning] = useState(null)
  const [removing, setRemoving] = useState(null)

  const assignedRoleIds = new Set((user?.roles ?? []).map((r) => r.id ?? r))

  const handleAssignRole = async (roleId) => {
    setAssigning(roleId)
    try {
      await usersApi.assignRole(id, roleId)
      refetch()
    } finally {
      setAssigning(null)
    }
  }

  const handleRemoveRole = async (roleId) => {
    setRemoving(roleId)
    try {
      await usersApi.removeRole(id, roleId)
      refetch()
    } finally {
      setRemoving(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">No se pudo cargar el usuario.</Alert></div>
  if (!user) return null

  return (
    <div className="page-mid">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>

      <div className="card card-lg" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <Avatar name={user.name} size="lg" imageUrl={user.profilePicture} />
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{user.name}</h1>
            <p className="text-muted">{user.email}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
              <Badge color={user.active ? 'green' : 'red'}>{user.active ? 'Activo' : 'Inactivo'}</Badge>
              {(user.roles ?? []).map((r) => (
                <Badge key={r.name ?? r} color="blue">{r.name ?? r}</Badge>
              ))}
            </div>
            {user.registrationDate && (
              <p className="text-muted text-sm" style={{ marginTop: '0.5rem' }}>
                Registrado: {new Date(user.registrationDate).toLocaleDateString('es-CO')}
              </p>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="section-title">Roles asignados</div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowRoleModal(true)}>+ Gestionar Roles</button>
      </div>

      <div className="card">
        {(user.roles ?? []).length === 0 ? (
          <p className="text-muted text-sm">Sin roles asignados.</p>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {(user.roles ?? []).map((r) => (
              <div key={r.id ?? r.name ?? r} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Badge color="purple">{r.name ?? r}</Badge>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleRemoveRole(r.id)}
                  disabled={removing === r.id}
                  style={{ padding: '2px 8px', fontSize: '0.75rem' }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showRoleModal} onClose={() => setShowRoleModal(false)} title="Asignar Rol">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {(allRoles ?? []).map((role) => {
            const already = assignedRoleIds.has(role.id)
            return (
              <div key={role.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem', background: 'var(--surface)', borderRadius: '8px' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{role.name}</div>
                  <div className="text-xs text-muted">{role.description}</div>
                </div>
                {already ? (
                  <Button variant="danger" size="sm" onClick={() => handleRemoveRole(role.id)} loading={removing === role.id}>Quitar</Button>
                ) : (
                  <Button size="sm" onClick={() => handleAssignRole(role.id)} loading={assigning === role.id}>Asignar</Button>
                )}
              </div>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
