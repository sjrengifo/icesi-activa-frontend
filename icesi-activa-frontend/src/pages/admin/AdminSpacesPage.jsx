import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as spacesApi from '../../api/spaces'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'

const EMPTY_FORM = { name: '', type: 'GYM', location: '', capacity: '', equipment: '', openingTime: '', closingTime: '', requiresBooking: false }

export default function AdminSpacesPage() {
  const { data: spaces, loading, error, refetch } = useFetch(spacesApi.getSpaces)
  const [editingSpace, setEditingSpace] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const openNew = () => { setForm(EMPTY_FORM); setEditingSpace(null); setShowModal(true) }
  const openEdit = (s) => {
    setForm({ name: s.name ?? s.spaceName, type: s.type ?? s.spaceType, location: s.location ?? s.spaceLocation, capacity: s.capacity ?? s.capacityNum ?? '', equipment: s.equipment ?? s.equipmentDesc ?? '', openingTime: s.openingTime ?? '', closingTime: s.closingTime ?? '', requiresBooking: s.requiresBooking ?? false })
    setEditingSpace(s)
    setShowModal(true)
  }
  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, capacity: form.capacity ? Number(form.capacity) : null }
      if (editingSpace) {
        await spacesApi.updateSpace(editingSpace.id, payload)
      } else {
        await spacesApi.createSpace(payload)
      }
      setShowModal(false)
      refetch()
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    setDeleting(id)
    try {
      await spacesApi.deleteSpace(id)
      refetch()
    } finally {
      setDeleting(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar espacios.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <h1>Espacios</h1>
        <button className="btn btn-primary" onClick={openNew}>+ Nuevo Espacio</button>
      </div>

      {spaces?.length === 0 ? (
        <EmptyState icon="🏟️" message="No hay espacios configurados." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr><th>Nombre</th><th>Tipo</th><th>Ubicación</th><th>Capacidad</th><th>Horario</th><th>Estado</th><th /></tr>
            </thead>
            <tbody>
              {(spaces ?? []).map((s) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name ?? s.spaceName}</td>
                  <td><Badge color="blue">{s.type ?? s.spaceType}</Badge></td>
                  <td className="text-muted text-sm">{s.location ?? s.spaceLocation}</td>
                  <td>{s.capacity ?? s.capacityNum ?? '—'}</td>
                  <td className="text-sm text-muted">{s.openingTime && s.closingTime ? `${s.openingTime} – ${s.closingTime}` : '—'}</td>
                  <td><Badge color={(s.active ?? s.isActive) ? 'green' : 'red'}>{(s.active ?? s.isActive) ? 'Activo' : 'Inactivo'}</Badge></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-sm btn-purple" onClick={() => openEdit(s)}>Editar</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)} disabled={deleting === s.id}>
                        {deleting === s.id ? '...' : 'Eliminar'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingSpace ? 'Editar Espacio' : 'Nuevo Espacio'}>
        <form onSubmit={handleSave} style={{ marginTop: '0.5rem' }}>
          <FormField label="Nombre" required><input className="form-control" name="name" value={form.name} onChange={handleChange} required /></FormField>
          <div className="form-row">
            <FormField label="Tipo">
              <select className="form-control" name="type" value={form.type} onChange={handleChange}>
                {['GYM','POOL','COURT','FIELD','STUDIO','OTHER'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Capacidad"><input className="form-control" type="number" name="capacity" value={form.capacity} onChange={handleChange} min="1" /></FormField>
          </div>
          <FormField label="Ubicación"><input className="form-control" name="location" value={form.location} onChange={handleChange} /></FormField>
          <div className="form-row">
            <FormField label="Apertura"><input className="form-control" type="time" name="openingTime" value={form.openingTime} onChange={handleChange} /></FormField>
            <FormField label="Cierre"><input className="form-control" type="time" name="closingTime" value={form.closingTime} onChange={handleChange} /></FormField>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>Guardar</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
