import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as eventApi from '../../api/events'
import * as spacesApi from '../../api/spaces'
import { FormField } from '../../components/forms/FormField'
import { Toggle } from '../../components/forms/Toggle'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'
import { useFetch } from '../../hooks/useFetch'

export default function EventFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { data: spaces } = useFetch(spacesApi.getSpaces)

  const [form, setForm] = useState({
    name: '', description: '', type: 'CLASS', eventDate: '', duration: 60,
    capacity: '', spaceId: '', imageUrl: '', price: '', requiresRegistration: true, status: 'SCHEDULED',
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    eventApi.getEventById(id)
      .then((ev) => setForm({
        name: ev.name ?? ev.eventName ?? '',
        description: ev.description ?? ev.eventDesc ?? '',
        type: ev.type ?? ev.eventType ?? 'CLASS',
        eventDate: ev.eventDate ? ev.eventDate.slice(0, 16) : '',
        duration: ev.durationMinutes ?? 60,
        capacity: ev.maxCapacity ?? ev.capacity ?? '',
        spaceId: ev.space?.id ?? '',
        imageUrl: ev.imageUrl ?? '',
        price: ev.priceAmount ?? ev.price ?? '',
        requiresRegistration: ev.requiresRegistration ?? true,
        status: ev.status ?? ev.eventStatus ?? 'SCHEDULED',
      }))
      .catch(() => setError('No se pudo cargar el evento.'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        ...form,
        duration: Number(form.duration),
        capacity: form.capacity ? Number(form.capacity) : null,
        price: form.price ? Number(form.price) : 0,
        spaceId: form.spaceId ? Number(form.spaceId) : null,
      }
      if (isEdit) {
        await eventApi.updateEvent(id, payload)
      } else {
        await eventApi.createEvent(payload)
      }
      navigate('/events')
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Error al guardar el evento.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page-narrow">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>
      <h1 style={{ marginBottom: '1.75rem' }}>{isEdit ? 'Editar Evento' : 'Nuevo Evento'}</h1>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: '1rem' }}>
        <FormField label="Nombre" required>
          <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Ej: Clase de Yoga" required />
        </FormField>

        <FormField label="Descripción" required>
          <textarea className="form-control" name="description" value={form.description} onChange={handleChange} placeholder="Describe el evento..." required />
        </FormField>

        <div className="form-row">
          <FormField label="Tipo" required>
            <select className="form-control" name="type" value={form.type} onChange={handleChange}>
              <option value="CLASS">Clase</option>
              <option value="WORKSHOP">Taller</option>
              <option value="TOURNAMENT">Torneo</option>
              <option value="OTHER">Otro</option>
            </select>
          </FormField>
          <FormField label="Estado">
            <select className="form-control" name="status" value={form.status} onChange={handleChange}>
              <option value="SCHEDULED">Programado</option>
              <option value="CANCELLED">Cancelado</option>
              <option value="COMPLETED">Completado</option>
            </select>
          </FormField>
        </div>

        <div className="form-row">
          <FormField label="Fecha y hora" required>
            <input className="form-control" type="datetime-local" name="eventDate" value={form.eventDate} onChange={handleChange} required />
          </FormField>
          <FormField label="Duración (minutos)">
            <input className="form-control" type="number" name="duration" value={form.duration} onChange={handleChange} min="1" />
          </FormField>
        </div>

        <div className="form-row">
          <FormField label="Cupos máximos">
            <input className="form-control" type="number" name="capacity" value={form.capacity} onChange={handleChange} min="1" placeholder="Sin límite" />
          </FormField>
          <FormField label="Precio ($)">
            <input className="form-control" type="number" name="price" value={form.price} onChange={handleChange} min="0" step="0.01" placeholder="0 = gratuito" />
          </FormField>
        </div>

        <FormField label="Espacio">
          <select className="form-control" name="spaceId" value={form.spaceId} onChange={handleChange}>
            <option value="">— Sin espacio asignado —</option>
            {(spaces ?? []).map((s) => (
              <option key={s.id} value={s.id}>{s.name ?? s.spaceName}</option>
            ))}
          </select>
        </FormField>

        <FormField label="URL Imagen">
          <input className="form-control" type="url" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
        </FormField>

        <FormField label="Requiere inscripción">
          <Toggle
            label="Activar inscripción previa"
            checked={form.requiresRegistration}
            onChange={(v) => setForm((f) => ({ ...f, requiresRegistration: v }))}
          />
        </FormField>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
          <Button type="submit" loading={saving}>{isEdit ? 'Guardar Cambios' : 'Crear Evento'}</Button>
        </div>
      </form>
    </div>
  )
}
