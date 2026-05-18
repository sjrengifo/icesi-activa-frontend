import { useParams, useNavigate } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as rolesApi from '../../api/roles'
import * as permsApi from '../../api/permissions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { useState } from 'react'

export default function AdminRoleDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: role, loading, error, refetch } = useFetch(() => rolesApi.getRoleById(id), [id])
  const { data: allPerms } = useFetch(permsApi.getPermissions)
  const [toggling, setToggling] = useState(null)

  // roles returns permissions as string names: ["CREATE_ROUTINE", ...]
  const assignedPermNames = new Set((role?.permissions ?? []).map((p) => p.permissionName ?? p.name ?? p))

  const handleToggle = async (permId, assigned) => {
    setToggling(permId)
    try {
      if (assigned) {
        await rolesApi.removePermissionFromRole(id, permId)
      } else {
        await rolesApi.addPermissionToRole(id, permId)
      }
      refetch()
    } finally {
      setToggling(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar el rol.</Alert></div>
  if (!role) return null

  return (
    <div className="page-mid">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>
      <div className="page-header">
        <h1>{role.name}</h1>
      </div>
      {role.description && <p className="text-muted" style={{ marginBottom: '1.5rem' }}>{role.description}</p>}

      <div className="section-title">Permisos</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
        {(allPerms ?? []).map((perm) => {
          const permName = perm.permissionName ?? perm.name
          const assigned = assignedPermNames.has(permName)
          return (
            <div key={perm.id} style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '0.75rem 1rem', background: assigned ? 'rgba(74,222,128,.05)' : 'var(--card)',
              border: `1px solid ${assigned ? 'rgba(74,222,128,.2)' : 'var(--border)'}`,
              borderRadius: 'var(--radius)',
            }}>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{permName}</div>
                <div className="text-xs text-muted">{perm.resourceName ?? perm.resource} → {perm.actionName ?? perm.action}</div>
              </div>
              <Button
                variant={assigned ? 'danger' : 'secondary'}
                size="sm"
                onClick={() => handleToggle(perm.id, assigned)}
                loading={toggling === perm.id}
              >
                {assigned ? 'Quitar' : 'Asignar'}
              </Button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
