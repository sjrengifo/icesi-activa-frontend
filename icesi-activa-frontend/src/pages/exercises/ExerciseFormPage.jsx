import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as exerciseApi from '../../api/exercises'
import { FormField } from '../../components/forms/FormField'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Spinner } from '../../components/ui/Spinner'

export default function ExerciseFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', type: 'STRENGTH', description: '', duration: '', difficulty: 'MEDIUM', videoUrl: '', imageUrl: '',
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    exerciseApi.getExerciseById(id)
      .then((ex) => setForm({
        name: ex.name ?? ex.exerciseName ?? '',
        type: ex.type ?? ex.exerciseType ?? 'STRENGTH',
        description: ex.description ?? ex.exerciseDesc ?? '',
        duration: ex.duration ?? ex.estimatedDuration ?? '',
        difficulty: ex.difficulty ?? ex.difficultyLevel ?? 'MEDIUM',
        videoUrl: ex.videoUrl ?? '',
        imageUrl: ex.imageUrl ?? '',
      }))
      .catch(() => setError('No se pudo cargar el ejercicio.'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, duration: form.duration ? Number(form.duration) : null }
      if (isEdit) {
        await exerciseApi.updateExercise(id, payload)
      } else {
        await exerciseApi.createExercise(payload)
      }
      navigate('/exercises')
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Error al guardar el ejercicio.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>

  return (
    <div className="page-narrow">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>
      <h1 style={{ marginBottom: '1.75rem' }}>{isEdit ? 'Editar Ejercicio' : 'Nuevo Ejercicio'}</h1>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: '1rem' }}>
        <FormField label="Nombre" required>
          <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Ej: Sentadilla" required />
        </FormField>

        <div className="form-row">
          <FormField label="Tipo" required>
            <select className="form-control" name="type" value={form.type} onChange={handleChange}>
              <option value="STRENGTH">Fuerza</option>
              <option value="CARDIO">Cardio</option>
              <option value="MOBILITY">Movilidad</option>
            </select>
          </FormField>
          <FormField label="Dificultad" required>
            <select className="form-control" name="difficulty" value={form.difficulty} onChange={handleChange}>
              <option value="LOW">Fácil</option>
              <option value="MEDIUM">Medio</option>
              <option value="HIGH">Difícil</option>
            </select>
          </FormField>
        </div>

        <FormField label="Descripción" required>
          <textarea className="form-control" name="description" value={form.description} onChange={handleChange} placeholder="Describe el ejercicio..." required />
        </FormField>

        <FormField label="Duración estimada (minutos)">
          <input className="form-control" type="number" name="duration" value={form.duration} onChange={handleChange} placeholder="15" min="1" />
        </FormField>

        <FormField label="URL Video demostrativo">
          <input className="form-control" type="url" name="videoUrl" value={form.videoUrl} onChange={handleChange} placeholder="https://youtube.com/..." />
        </FormField>

        <FormField label="URL Imagen">
          <input className="form-control" type="url" name="imageUrl" value={form.imageUrl} onChange={handleChange} placeholder="https://..." />
        </FormField>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
          <Button type="submit" loading={saving}>{isEdit ? 'Guardar Cambios' : 'Crear Ejercicio'}</Button>
        </div>
      </form>
    </div>
  )
}
