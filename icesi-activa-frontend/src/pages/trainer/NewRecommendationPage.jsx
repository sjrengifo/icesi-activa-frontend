import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as recsApi from '../../api/recommendations'
import * as assignmentsApi from '../../api/assignments'
import { FormField } from '../../components/forms/FormField'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'

const REC_TYPES = [
  { value: 'TIP', label: 'Consejo general' },
  { value: 'ROUTINE', label: 'Recomendación de rutina' },
  { value: 'EXERCISE', label: 'Ejercicio específico' },
  { value: 'NUTRITION', label: 'Nutrición' },
  { value: 'REST', label: 'Descanso' },
]

export default function NewRecommendationPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const preUserId = params.get('userId') ?? ''

  const { data: assignments } = useFetch(() => assignmentsApi.getTrainerAssignments(user?.id), [user?.id])
  const assignedUsers = (assignments ?? []).filter((a) => a.active ?? a.isActive)

  const [form, setForm] = useState({ userId: preUserId, recommendationTitle: '', recommendationType: 'TIP', recommendationContent: '', validUntilDate: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await recsApi.createRecommendation({
        userId: Number(form.userId),
        recommendationTitle: form.recommendationTitle,
        recommendationType: form.recommendationType,
        recommendationContent: form.recommendationContent,
        validUntilDate: form.validUntilDate || null,
      })
      navigate('/trainer/recommendations/mine', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Error al crear la recomendación.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-narrow">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>
      <h1 style={{ marginBottom: '1.75rem' }}>Nueva Recomendación</h1>

      {error && <Alert type="error">{error}</Alert>}

      <form onSubmit={handleSubmit} className="card" style={{ marginTop: '1rem' }}>
        <FormField label="Usuario" required>
          <select className="form-control" name="userId" value={form.userId} onChange={handleChange} required>
            <option value="">Selecciona un usuario...</option>
            {assignedUsers.map((a) => (
              <option key={a.userId ?? a.user?.id} value={a.userId ?? a.user?.id}>
                {a.userName ?? a.user?.name ?? `Usuario #${a.userId}`}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Título" required>
          <input className="form-control" name="recommendationTitle" value={form.recommendationTitle} onChange={handleChange} placeholder="Ej: Mejora tu técnica de sentadilla" required />
        </FormField>

        <FormField label="Tipo" required>
          <select className="form-control" name="recommendationType" value={form.recommendationType} onChange={handleChange}>
            {REC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </FormField>

        <FormField label="Contenido" required>
          <textarea className="form-control" name="recommendationContent" value={form.recommendationContent} onChange={handleChange} placeholder="Describe la recomendación en detalle..." required style={{ minHeight: '120px' }} />
        </FormField>

        <FormField label="Válido hasta">
          <input className="form-control" type="date" name="validUntilDate" value={form.validUntilDate} onChange={handleChange} />
        </FormField>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
          <Button type="submit" loading={saving}>Enviar Recomendación</Button>
        </div>
      </form>
    </div>
  )
}
