import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as permsApi from '../../api/permissions'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'

const RESOURCE_COLOR = { USER: 'blue', ROLE: 'purple', EXERCISE: 'green', ROUTINE: 'cyan', EVENT: 'orange', SPACE: 'yellow' }
const EMPTY_FORM = { permissionName: '', resourceName: '', actionName: '', descriptionText: '' }

export default function AdminPermissionsPage() {
  const { data: permissions, loading, error, refetch } = useFetch(permsApi.getPermissions)
  const [showModal, setShowModal] = useState(false)
  const [editingPerm, setEditingPerm] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [formError, setFormError] = useState('')

  const openNew = () => {
    setForm(EMPTY_FORM)
    setEditingPerm(null)
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (p) => {
    setForm({
      permissionName: p.permissionName ?? '',
      resourceName: p.resourceName ?? '',
      actionName: p.actionName ?? '',
      descriptionText: p.descriptionText ?? '',
    })
    setEditingPerm(p)
    setFormError('')
    setShowModal(true)
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      if (editingPerm) {
        await permsApi.updatePermission(editingPerm.id, form)
      } else {
        await permsApi.createPermission(form)
      }
      setShowModal(false)
      refetch()
    } catch (err) {
      setFormError(err?.response?.data?.message ?? 'Error al guardar el permiso.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este permiso? Esta acción no se puede deshacer.')) return
    setDeleting(id)
    try {
      await permsApi.deletePermission(id)
      refetch()
    } catch (err) {
      alert(err?.response?.data?.message ?? 'Error al eliminar el permiso.')
    } finally {
      setDeleting(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar permisos.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Permisos del Sistema</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Nuevo Permiso</button>
      </div>

      {(permissions ?? []).length === 0 ? (
        <EmptyState icon="🔑" message="No hay permisos configurados." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Recurso</th>
                <th>Acción</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {(permissions ?? []).map((p) => {
                const name = p.permissionName ?? p.name
                const resource = p.resourceName ?? p.resource
                const action = p.actionName ?? p.action
                const description = p.descriptionText ?? p.description
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 500 }}>{name}</td>
                    <td><Badge color={RESOURCE_COLOR[resource] ?? 'gray'}>{resource}</Badge></td>
                    <td><Badge color="gray">{action}</Badge></td>
                    <td className="text-muted text-sm">{description ?? '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-sm btn-purple" onClick={() => openEdit(p)}>Editar</button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(p.id)}
                          disabled={deleting === p.id}
                        >
                          {deleting === p.id ? '...' : 'Eliminar'}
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

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingPerm ? 'Editar Permiso' : 'Nuevo Permiso'}>
        <form onSubmit={handleSave} style={{ marginTop: '0.5rem' }}>
          {formError && <Alert type="error" onClose={() => setFormError('')}>{formError}</Alert>}

          <FormField label="Nombre del permiso" required>
            <input
              className="form-control"
              name="permissionName"
              value={form.permissionName}
              onChange={handleChange}
              placeholder="Ej: CREATE_EXERCISE"
              required
              disabled={!!editingPerm}
            />
          </FormField>

          <div className="form-row">
            <FormField label="Recurso" required>
              <input
                className="form-control"
                name="resourceName"
                value={form.resourceName}
                onChange={handleChange}
                placeholder="Ej: EXERCISE"
                required
              />
            </FormField>
            <FormField label="Acción" required>
              <input
                className="form-control"
                name="actionName"
                value={form.actionName}
                onChange={handleChange}
                placeholder="Ej: CREATE"
                required
              />
            </FormField>
          </div>

          <FormField label="Descripción">
            <textarea
              className="form-control"
              name="descriptionText"
              value={form.descriptionText}
              onChange={handleChange}
              placeholder="Descripción opcional del permiso..."
            />
          </FormField>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>{editingPerm ? 'Guardar Cambios' : 'Crear Permiso'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
