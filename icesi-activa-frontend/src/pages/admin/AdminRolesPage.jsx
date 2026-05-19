import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import * as rolesApi from '../../api/roles'
import * as permsApi from '../../api/permissions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'

export default function AdminRolesPage() {
  const { data: roles, loading, error, refetch } = useFetch(rolesApi.getRoles)
  const { data: allPerms } = useFetch(permsApi.getPermissions)

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [createForm, setCreateForm] = useState({ name: '', description: '', permissionIds: [] })
  const [editDesc, setEditDesc] = useState('')
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(null)
  const [formError, setFormError] = useState('')

  const openCreate = () => {
    setCreateForm({ name: '', description: '', permissionIds: [] })
    setFormError('')
    setShowCreateModal(true)
  }

  const openEdit = (role) => {
    setEditingRole(role)
    setEditDesc(role.description ?? '')
    setFormError('')
    setShowEditModal(true)
  }

  const togglePermId = (id) => {
    setCreateForm((f) => ({
      ...f,
      permissionIds: f.permissionIds.includes(id)
        ? f.permissionIds.filter((x) => x !== id)
        : [...f.permissionIds, id],
    }))
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    if (createForm.permissionIds.length === 0) {
      setFormError('Debes asignar al menos un permiso.')
      return
    }
    setSaving(true)
    try {
      await rolesApi.createRole({
        name: createForm.name,
        description: createForm.description,
        permissionIds: createForm.permissionIds,
      })
      setShowCreateModal(false)
      refetch()
    } catch (err) {
      setFormError(err?.response?.data?.message ?? 'Error al crear el rol.')
    } finally {
      setSaving(false)
    }
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      await rolesApi.updateRole(editingRole.id, { description: editDesc })
      setShowEditModal(false)
      refetch()
    } catch (err) {
      setFormError(err?.response?.data?.message ?? 'Error al actualizar el rol.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (role) => {
    if (!window.confirm(`¿Desactivar el rol "${role.name}"? Quedará inactivo y no podrá asignarse a nuevos usuarios.`)) return
    setDeactivating(role.id)
    try {
      await rolesApi.deleteRole(role.id)
      refetch()
    } catch (err) {
      alert(err?.response?.data?.message ?? 'Error al desactivar el rol.')
    } finally {
      setDeactivating(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar roles.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Roles del Sistema</h1>
        <button className="btn btn-primary" onClick={openCreate}>+ Nuevo Rol</button>
      </div>

      {(roles ?? []).length === 0 ? (
        <EmptyState icon="🏷️" message="No hay roles configurados." />
      ) : (
        <div className="grid-auto-lg">
          {(roles ?? []).map((role) => (
            <div key={role.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3 style={{ fontSize: '1rem' }}>{role.name}</h3>
                <Badge color={(role.active ?? role.isActive) ? 'green' : 'red'}>
                  {(role.active ?? role.isActive) ? 'Activo' : 'Inactivo'}
                </Badge>
              </div>
              {role.description && <p className="text-muted text-sm">{role.description}</p>}
              <div style={{ flex: 1 }}>
                <p className="text-xs text-muted" style={{ marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Permisos</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {(role.permissions ?? []).slice(0, 8).map((p) => (
                    <span key={p.id ?? p.name ?? p} className="chip" style={{ fontSize: '0.72rem' }}>{p.name ?? p}</span>
                  ))}
                  {(role.permissions ?? []).length > 8 && (
                    <span className="chip" style={{ fontSize: '0.72rem' }}>+{(role.permissions ?? []).length - 8} más</span>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                <Link to={`/admin/roles/${role.id}`} className="btn btn-sm btn-info" style={{ flex: 1, textAlign: 'center' }}>Permisos</Link>
                {(role.active ?? role.isActive) && (
                  <>
                    <button className="btn btn-sm btn-purple" onClick={() => openEdit(role)}>Editar</button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeactivate(role)}
                      disabled={deactivating === role.id}
                    >
                      {deactivating === role.id ? '...' : 'Desactivar'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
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
              {(allPerms ?? []).map((p) => {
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
