import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as recsApi from '../../api/recommendations'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import { FormField } from '../../components/forms/FormField'
import { timeAgo } from '../../utils/formatDate'

const REC_TYPES = [
  { value: 'TIP', label: 'Consejo general' },
  { value: 'ROUTINE', label: 'Rutina' },
  { value: 'EXERCISE', label: 'Ejercicio' },
  { value: 'NUTRITION', label: 'Nutrición' },
  { value: 'REST', label: 'Descanso' },
]
const TYPE_COLOR = { TIP: 'blue', ROUTINE: 'green', EXERCISE: 'purple', NUTRITION: 'orange', REST: 'cyan' }
const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'unread', label: 'Sin leer' },
  { value: 'read', label: 'Leídas' },
]

export default function TrainerMyRecommendationsPage() {
  const { user } = useAuth()
  const trainerId = user?.id

  const fetchFn = useMemo(
    () => (trainerId ? () => recsApi.getByTrainer(trainerId) : () => Promise.resolve([])),
    [trainerId],
  )
  const { data: items, loading, error, refetch } = useFetch(fetchFn, [trainerId])

  const [editing, setEditing] = useState(null)   // recomendación editándose
  const [form, setForm] = useState({ recommendationTitle: '', recommendationType: 'TIP', recommendationContent: '' })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [busy, setBusy] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState({ type: '', msg: '' })

  const list = useMemo(() => {
    return (items ?? []).filter((r) => {
      const read = !!(r.readFlag ?? r.read)
      if (filter === 'unread' && read) return false
      if (filter === 'read' && !read) return false
      if (search) {
        const hay = `${r.recommendationTitle ?? ''} ${r.userName ?? ''} ${r.recommendationContent ?? ''}`.toLowerCase()
        if (!hay.includes(search.toLowerCase())) return false
      }
      return true
    }).sort((a, b) => new Date(b.recommendationDate ?? 0).getTime() - new Date(a.recommendationDate ?? 0).getTime())
  }, [items, filter, search])

  const startEdit = (r) => {
    setEditing(r)
    setForm({
      recommendationTitle: r.recommendationTitle ?? '',
      recommendationType: r.recommendationType ?? 'TIP',
      recommendationContent: r.recommendationContent ?? '',
    })
  }

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing) return
    setBusy(editing.id)
    setFeedback({ type: '', msg: '' })
    try {
      await recsApi.updateRecommendation(editing.id, {
        userId: editing.userId,
        recommendationTitle: form.recommendationTitle,
        recommendationType: form.recommendationType,
        recommendationContent: form.recommendationContent,
        validUntilDate: editing.validUntilDate ?? null,
      })
      setEditing(null)
      setFeedback({ type: 'success', msg: 'Recomendación actualizada.' })
      refetch()
    } catch (err) {
      setFeedback({ type: 'error', msg: err?.response?.data?.message ?? 'No se pudo actualizar.' })
    } finally {
      setBusy(null)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    setBusy(confirmDelete.id)
    try {
      await recsApi.deleteRecommendation(confirmDelete.id)
      setConfirmDelete(null)
      setFeedback({ type: 'success', msg: 'Recomendación eliminada.' })
      refetch()
    } catch (err) {
      setFeedback({ type: 'error', msg: err?.response?.data?.message ?? 'No se pudo eliminar.' })
    } finally {
      setBusy(null)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar tus recomendaciones.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Mis recomendaciones enviadas</h1>
          <p className="text-muted text-sm">Gestiona las recomendaciones que has enviado a tus asignados.</p>
        </div>
        <Link to="/trainer/recommendations/new" className="btn btn-primary">+ Nueva recomendación</Link>
      </div>

      {feedback.msg && (
        <Alert type={feedback.type === 'success' ? 'success' : 'error'} onClose={() => setFeedback({ type: '', msg: '' })}>
          {feedback.msg}
        </Alert>
      )}

      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', margin: '1rem 0 1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`btn btn-sm ${filter === f.value ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="form-control"
          style={{ maxWidth: '260px' }}
          placeholder="Buscar título o alumno..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {list.length === 0 ? (
        <EmptyState icon="💡" message="No has enviado recomendaciones que coincidan con los filtros." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {list.map((r) => {
            const read = !!(r.readFlag ?? r.read)
            return (
              <div key={r.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', margin: 0 }}>{r.recommendationTitle}</h3>
                    <div className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>
                      Para <strong>{r.userName ?? `Usuario #${r.userId}`}</strong> · enviada {timeAgo(r.recommendationDate)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                    <Badge color={TYPE_COLOR[r.recommendationType] ?? 'gray'}>
                      {(REC_TYPES.find((t) => t.value === r.recommendationType)?.label) ?? r.recommendationType}
                    </Badge>
                    <Badge color={read ? 'green' : 'orange'}>{read ? 'Leída' : 'Sin leer'}</Badge>
                  </div>
                </div>
                <p className="text-sm" style={{ color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{r.recommendationContent}</p>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                  <Button variant="secondary" size="sm" onClick={() => startEdit(r)}>✎ Editar</Button>
                  <Button variant="danger" size="sm" onClick={() => setConfirmDelete(r)}>✕ Eliminar</Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Edit modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Editar recomendación">
        {editing && (
          <form onSubmit={handleSave} style={{ marginTop: '0.5rem' }}>
            <FormField label="Título" required>
              <input className="form-control" name="recommendationTitle" value={form.recommendationTitle} onChange={handleChange} required />
            </FormField>
            <FormField label="Tipo" required>
              <select className="form-control" name="recommendationType" value={form.recommendationType} onChange={handleChange}>
                {REC_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </FormField>
            <FormField label="Contenido" required>
              <textarea className="form-control" name="recommendationContent" value={form.recommendationContent} onChange={handleChange} required style={{ minHeight: '120px' }} />
            </FormField>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditing(null)}>Cancelar</button>
              <Button type="submit" loading={busy === editing.id}>Guardar cambios</Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Confirm delete */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Eliminar recomendación">
        {confirmDelete && (
          <>
            <p>Vas a eliminar &ldquo;<strong>{confirmDelete.recommendationTitle}</strong>&rdquo; enviada a {confirmDelete.userName}.</p>
            <Alert type="warn">Esta acción es irreversible.</Alert>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <Button variant="danger" loading={busy === confirmDelete.id} onClick={handleDelete}>Eliminar</Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
