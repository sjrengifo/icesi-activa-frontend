import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as routineApi from '../../api/routines'
import { useAuth } from '../../context/AuthContext'
import { FormField } from '../../components/forms/FormField'
import { Toggle } from '../../components/forms/Toggle'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'

export default function RoutineFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { isTrainer } = useAuth()

  const [form, setForm] = useState({
    routineName: '', routineDesc: '', startDate: '', endDate: '', weeklyFrequency: 3, isTemplate: false,
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    routineApi.getRoutineById(id)
      .then((r) => setForm({
        routineName: r.routineName ?? r.name ?? '',
        routineDesc: r.routineDesc ?? r.description ?? '',
        startDate: r.startDate ?? '',
        endDate: r.endDate ?? '',
        weeklyFrequency: r.weeklyFrequency ?? 3,
        isTemplate: r.isTemplate ?? r.template ?? false,
      }))
      .catch(() => setError('No se pudo cargar la rutina.'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, weeklyFrequency: Number(form.weeklyFrequency) }
      if (isEdit) {
        await routineApi.updateRoutine(id, payload)
      } else {
        await routineApi.createRoutine(payload)
      }
      navigate('/routines')
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Error al guardar la rutina.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page-narrow">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>
      <h1 style={{ marginBottom: '1.75rem' }}>{isEdit ? 'Editar Rutina' : 'Nueva Rutina'}</h1>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: '1rem' }}>
        <FormField label="Nombre" required>
          <input className="form-control" name="routineName" value={form.routineName} onChange={handleChange} placeholder="Ej: Rutina Full Body" required />
        </FormField>

        <FormField label="Descripción">
          <textarea className="form-control" name="routineDesc" value={form.routineDesc} onChange={handleChange} placeholder="Describe tu rutina..." />
        </FormField>

        <div className="form-row">
          <FormField label="Fecha inicio" required>
            <input className="form-control" type="date" name="startDate" value={form.startDate} onChange={handleChange} required />
          </FormField>
          <FormField label="Fecha fin">
            <input className="form-control" type="date" name="endDate" value={form.endDate} onChange={handleChange} />
          </FormField>
        </div>

        <FormField label="Frecuencia semanal (días)">
          <input className="form-control" type="number" name="weeklyFrequency" value={form.weeklyFrequency} onChange={handleChange} min="1" max="7" />
        </FormField>

        {isTrainer() && (
          <FormField label="Es plantilla pública">
            <Toggle
              label="Publicar como plantilla para otros usuarios"
              checked={form.isTemplate}
              onChange={(v) => setForm((f) => ({ ...f, isTemplate: v }))}
            />
          </FormField>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
          <Button type="submit" loading={saving}>{isEdit ? 'Guardar Cambios' : 'Crear Rutina'}</Button>
        </div>
      </form>
    </div>
  )
}
