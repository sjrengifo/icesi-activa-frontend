import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import {
  useRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
} from '../../api/queries/roles'
import * as permsApi from '../../api/permissions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'

interface RoleItem {
  id: number | string
  name: string
  description?: string
  active?: boolean
  isActive?: boolean
  permissions?: Array<{ id?: number; name?: string } | string>
}

export default function AdminRolesPage() {
  // Vitrina: la lista de roles ahora es una query tipada con caché. Los
  // permisos (uso lateral) siguen pasando por `useFetch`, que internamente
  // delega en TanStack Query gracias al adapter.
  const { data: roles, isPending, isError } = useRolesQuery()
  const { data: allPerms } = useFetch(permsApi.getPermissions)
  const createMutation = useCreateRoleMutation()
  const updateMutation = useUpdateRoleMutation()
  const deleteMutation = useDeleteRoleMutation()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null)
  const [createForm, setCreateForm] = useState<{ name: string; description: string; permissionIds: number[] }>(
    { name: '', description: '', permissionIds: [] },
  )
  const [editDesc, setEditDesc] = useState('')
  const [formError, setFormError] = useState('')

  const openCreate = () => {
    setCreateForm({ name: '', description: '', permissionIds: [] })
    setFormError('')
    setShowCreateModal(true)
  }

  const openEdit = (role: RoleItem) => {
    setEditingRole(role)
    setEditDesc(role.description ?? '')
    setFormError('')
    setShowEditModal(true)
  }

  const togglePermId = (id: number) => {
    setCreateForm((f) => ({
      ...f,
      permissionIds: f.permissionIds.includes(id)
        ? f.permissionIds.filter((x) => x !== id)
        : [...f.permissionIds, id],
    }))
  }

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')
    if (createForm.permissionIds.length === 0) {
      setFormError('Debes asignar al menos un permiso.')
      return
    }
    try {
      await createMutation.mutateAsync({
        name: createForm.name,
        description: createForm.description,
        permissionIds: createForm.permissionIds,
      })
      setShowCreateModal(false)
    } catch (err) {
      const e2 = err as { response?: { data?: { message?: string } } }
      setFormError(e2?.response?.data?.message ?? 'Error al crear el rol.')
    }
  }

  const handleEditSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError('')
    if (!editingRole) return
    try {
      await updateMutation.mutateAsync({ id: editingRole.id, data: { description: editDesc } })
      setShowEditModal(false)
    } catch (err) {
      const e2 = err as { response?: { data?: { message?: string } } }
      setFormError(e2?.response?.data?.message ?? 'Error al actualizar el rol.')
    }
  }

  const handleDeactivate = async (role: RoleItem) => {
    if (!window.confirm(`¿Desactivar el rol "${role.name}"? Quedará inactivo y no podrá asignarse a nuevos usuarios.`)) return
    try {
      await deleteMutation.mutateAsync(role.id)
    } catch (err) {
      const e2 = err as { response?: { data?: { message?: string } } }
      alert(e2?.response?.data?.message ?? 'Error al desactivar el rol.')
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending

  if (isPending) return <div className="page"><Spinner /></div>
  if (isError) return <div className="page"><Alert type="error">Error al cargar roles.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Roles del Sistema</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Rol</button>
      </div>

      {(((roles as RoleItem[] | undefined) ?? []).length === 0) ? (
        <EmptyState icon="🏷️" message="No hay roles configurados." />
      ) : (
        <div className="grid-auto-lg">
          {((roles as RoleItem[] | undefined) ?? []).map((role) => {
            const isActive = role.active ?? role.isActive
            return (
              <div key={role.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ fontSize: '1rem' }}>{role.name}</h3>
                  <Badge color={isActive ? 'green' : 'red'}>
                    {isActive ? 'Activo' : 'Inactivo'}
                  </Badge>
                </div>
                {role.description && <p className="text-muted text-sm">{role.description}</p>}
                <div style={{ flex: 1 }}>
                  <p className="text-xs text-muted" style={{ marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Permisos</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {(role.permissions ?? []).slice(0, 8).map((p, i) => {
                      const obj = typeof p === 'string' ? { name: p } : p
                      return (
                        <span key={obj.id ?? obj.name ?? i} className="chip" style={{ fontSize: '0.72rem' }}>
                          {obj.name}
                        </span>
                      )
                    })}
                    {(role.permissions ?? []).length > 8 && (
                      <span className="chip" style={{ fontSize: '0.72rem' }}>+{(role.permissions ?? []).length - 8} más</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                  <Link to={`/admin/roles/${role.id}`} className="btn btn-sm btn-info" style={{ flex: 1, textAlign: 'center' }}>Permisos</Link>
                  {isActive && (
                    <>
                      <button className="btn btn-sm btn-purple" onClick={() => openEdit(role)}>Editar</button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeactivate(role)}
                        disabled={deleteMutation.isPending && deleteMutation.variables === role.id}
                      >
                        {deleteMutation.isPending && deleteMutation.variables === role.id ? '...' : 'Desactivar'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Role Modal */}
      <Modal open={showCreateModal} onClose={() => setShowCreateModal(false)} title="Nuevo Rol">
        <form onSubmit={handleCreate} style={{ marginTop: '0.5rem' }}>
          {formError && <Alert type="error" onClose={() => setFormError('')}>{formError}</Alert>}

          <FormField label="Nombre del rol" required>
            <input
              className="form-control"
              value={createForm.name}
              onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej: SUPERVISOR"
              required
            />
          </FormField>

          <FormField label="Descripción">
            <textarea
              className="form-control"
              value={createForm.description}
              onChange={(e) => setCreateForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Descripción del rol..."
            />
          </FormField>

          <FormField label="Permisos (selecciona al menos uno)" required>
            <div style={{ maxHeight: '240px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '0.5rem' }}>
              {((allPerms as Array<{ id: number; permissionName?: string; name?: string; resourceName?: string; actionName?: string }> | null) ?? []).map((p) => {
                const name = p.permissionName ?? p.name
                const checked = createForm.permissionIds.includes(p.id)
                return (
                  <label key={p.id} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.35rem 0.5rem', cursor: 'pointer', borderRadius: '4px', background: checked ? 'rgba(74,222,128,.08)' : 'transparent' }}>
                    <input type="checkbox" checked={checked} onChange={() => togglePermId(p.id)} />
                    <span style={{ fontSize: '0.85rem', fontWeight: checked ? 500 : 400 }}>{name}</span>
                    <span className="text-xs text-muted" style={{ marginLeft: 'auto' }}>{p.resourceName} → {p.actionName}</span>
                  </label>
                )
              })}
            </div>
            <p className="text-xs text-muted" style={{ marginTop: '0.35rem' }}>{createForm.permissionIds.length} permiso(s) seleccionado(s)</p>
          </FormField>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>Crear Rol</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Role Modal — backend RoleUpdateDto only allows updating description */}
      <Modal open={showEditModal} onClose={() => setShowEditModal(false)} title={`Editar Rol: ${editingRole?.name}`}>
        <form onSubmit={handleEditSave} style={{ marginTop: '0.5rem' }}>
          {formError && <Alert type="error" onClose={() => setFormError('')}>{formError}</Alert>}
          <p className="text-sm text-muted" style={{ marginBottom: '1rem' }}>
            Para modificar los permisos del rol usa el botón &ldquo;Permisos&rdquo; en la tarjeta.
          </p>
          <FormField label="Descripción">
            <textarea
              className="form-control"
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              placeholder="Descripción del rol..."
            />
          </FormField>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>Guardar Cambios</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
