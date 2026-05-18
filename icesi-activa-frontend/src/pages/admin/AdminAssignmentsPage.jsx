import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as assignmentsApi from '../../api/assignments'
import * as usersApi from '../../api/users'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'

export default function AdminAssignmentsPage() {
  const { data: assignments, loading, error, refetch } = useFetch(assignmentsApi.getAssignments)
  const { data: trainers } = useFetch(() => usersApi.getUsersByRole('TRAINER'))
  const { data: students } = useFetch(() => usersApi.getUsersByRole('STUDENT'))
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ trainerId: '', userId: '', notesText: '' })
  const [saving, setSaving] = useState(false)
  const [deactivating, setDeactivating] = useState(null)

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await assignmentsApi.createAssignment({ trainerId: Number(form.trainerId), userId: Number(form.userId), notesText: form.notesText })
      setShowModal(false)
      refetch()
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (id) => {
    setDeactivating(id)
    try {
      await assignmentsApi.deactivateAssignment(id)
      refetch()
    } finally {
      setDeactivating(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar asignaciones.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Asignaciones Entrenador–Usuario</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Nueva Asignación</button>
      </div>

      {assignments?.length === 0 ? (
        <EmptyState icon="🤝" message="No hay asignaciones registradas." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Entrenador</th><th>Usuario</th><th>Fecha</th><th>Estado</th><th /></tr>
            </thead>
            <tbody>
              {(assignments ?? []).map((a) => (
                <tr key={a.id}>
                  <td>{a.trainerName ?? a.trainer?.name ?? `Entrenador #${a.trainerId}`}</td>
                  <td>{a.userName ?? a.user?.name ?? `Usuario #${a.userId}`}</td>
                  <td className="text-muted text-sm">{a.assignmentDate ? new Date(a.assignmentDate).toLocaleDateString('es-CO') : '—'}</td>
                  <td><Badge color={(a.active ?? a.isActive) ? 'green' : 'red'}>{(a.active ?? a.isActive) ? 'Activa' : 'Inactiva'}</Badge></td>
                  <td>
                    {(a.active ?? a.isActive) && (
                      <button className="btn btn-sm btn-danger" onClick={() => handleDeactivate(a.id)} disabled={deactivating === a.id}>
                        {deactivating === a.id ? '...' : 'Desactivar'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nueva Asignación">
        <form onSubmit={handleCreate} style={{ marginTop: '0.5rem' }}>
          <FormField label="Entrenador" required>
            <select className="form-control" name="trainerId" value={form.trainerId} onChange={handleChange} required>
              <option value="">Selecciona un entrenador...</option>
              {(trainers ?? []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </FormField>
          <FormField label="Usuario a asignar" required>
            <select className="form-control" name="userId" value={form.userId} onChange={handleChange} required>
              <option value="">Selecciona un usuario...</option>
              {(students ?? []).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
            </select>
          </FormField>
          <FormField label="Notas">
            <textarea className="form-control" name="notesText" value={form.notesText} onChange={handleChange} placeholder="Observaciones opcionales..." />
          </FormField>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>Crear Asignación</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
