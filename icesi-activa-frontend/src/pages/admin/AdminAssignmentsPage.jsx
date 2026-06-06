import { useState, useMemo } from 'react'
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
import { Avatar } from '../../components/ui/Avatar'
import { StatCard } from '../../components/ui/StatCard'

const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Activas' },
  { value: 'inactive', label: 'Inactivas' },
]

export default function AdminAssignmentsPage() {
  const { data: assignments, loading, error, refetch } = useFetch(assignmentsApi.getAssignments)
  const { data: trainers } = useFetch(() => usersApi.getUsersByRole('TRAINER'))
  const { data: students } = useFetch(() => usersApi.getUsersByRole('STUDENT'))

  const [selectedTrainerId, setSelectedTrainerId] = useState('all')
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ trainerId: '', userId: '', notesText: '' })
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState({ type: '', msg: '' })

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const openCreate = (trainerId = '') => {
    setForm({ trainerId: trainerId ? String(trainerId) : '', userId: '', notesText: '' })
    setShowCreate(true)
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    setFeedback({ type: '', msg: '' })
    try {
      await assignmentsApi.createAssignment({
        trainerId: Number(form.trainerId),
        userId: Number(form.userId),
        notesText: form.notesText?.trim() || null,
      })
      setShowCreate(false)
      setFeedback({ type: 'success', msg: 'Asignación creada.' })
      refetch()
    } catch (err) {
      setFeedback({ type: 'error', msg: err?.response?.data?.message ?? 'No se pudo crear la asignación.' })
    } finally {
      setSaving(false)
    }
  }

  const handleAction = async (a, action) => {
    setBusy(a.id)
    setFeedback({ type: '', msg: '' })
    try {
      if (action === 'deactivate') await assignmentsApi.deactivateAssignment(a.id)
      if (action === 'reactivate') await assignmentsApi.reactivateAssignment(a.id)
      if (action === 'delete')     await assignmentsApi.hardDeleteAssignment(a.id)
      setConfirmDelete(null)
      refetch()
    } catch (err) {
      setFeedback({ type: 'error', msg: err?.response?.data?.message ?? 'Operación fallida.' })
    } finally {
      setBusy(null)
    }
  }

  // Stats summary
  const stats = useMemo(() => {
    const all = assignments ?? []
    const active = all.filter((a) => a.active ?? a.isActive)
    const trainersWithActive = new Set(active.map((a) => a.trainerId)).size
    const studentsAssigned = new Set(active.map((a) => a.userId)).size
    return {
      total: all.length,
      active: active.length,
      inactive: all.length - active.length,
      trainersBusy: trainersWithActive,
      studentsAssigned,
    }
  }, [assignments])

  // Counts per trainer (for the side picker)
  const trainerCounts = useMemo(() => {
    const map = new Map()
    for (const a of assignments ?? []) {
      const id = a.trainerId
      const isActive = a.active ?? a.isActive
      const cur = map.get(id) ?? { total: 0, active: 0 }
      cur.total += 1
      if (isActive) cur.active += 1
      map.set(id, cur)
    }
    return map
  }, [assignments])

  // Students without any active assignment
  const unassignedStudents = useMemo(() => {
    const activeUserIds = new Set(
      (assignments ?? []).filter((a) => a.active ?? a.isActive).map((a) => a.userId),
    )
    return (students ?? []).filter((u) => !activeUserIds.has(u.id))
  }, [assignments, students])

  // Grouped main view
  const groups = useMemo(() => {
    const map = new Map()
    for (const a of assignments ?? []) {
      const isActive = a.active ?? a.isActive
      if (filter === 'active' && !isActive) continue
      if (filter === 'inactive' && isActive) continue
      if (selectedTrainerId !== 'all' && Number(selectedTrainerId) !== a.trainerId) continue
      const trainerName = a.trainerName ?? `Entrenador #${a.trainerId}`
      const userName = a.userName ?? `Usuario #${a.userId}`
      if (search && !trainerName.toLowerCase().includes(search.toLowerCase())
          && !userName.toLowerCase().includes(search.toLowerCase())) continue
      const k = a.trainerId ?? trainerName
      const g = map.get(k) ?? { trainerId: a.trainerId, trainerName, items: [] }
      g.items.push(a)
      map.set(k, g)
    }
    return [...map.values()].sort((x, y) => x.trainerName.localeCompare(y.trainerName))
  }, [assignments, filter, search, selectedTrainerId])

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">Error al cargar asignaciones.</Alert></div>

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Asignaciones Entrenador–Usuario</h1>
          <p className="text-muted text-sm">Vista panorámica con filtros, métricas y acceso rápido por entrenador.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openCreate()}>+ Nueva asignación</button>
      </div>

      {feedback.msg && (
        <Alert type={feedback.type === 'success' ? 'success' : 'error'} onClose={() => setFeedback({ type: '', msg: '' })}>
          {feedback.msg}
        </Alert>
      )}

      {/* Summary */}
      <div className="grid-3" style={{ marginBottom: '1.5rem' }}>
        <StatCard label="Asignaciones activas" value={stats.active} color="green" icon="🤝" />
        <StatCard label="Estudiantes con entrenador" value={stats.studentsAssigned} color="cyan" icon="🎓" />
        <StatCard label="Sin entrenador" value={unassignedStudents.length} color="purple" icon="🆓" />
      </div>

      {/* Trainer picker */}
      {(trainers ?? []).length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="text-xs text-muted" style={{ marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Filtrar por entrenador
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              className={`btn btn-sm ${selectedTrainerId === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSelectedTrainerId('all')}
            >
              Todos
            </button>
            {(trainers ?? []).map((t) => {
              const c = trainerCounts.get(t.id) ?? { total: 0, active: 0 }
              const sel = String(selectedTrainerId) === String(t.id)
              return (
                <button
                  key={t.id}
                  className={`btn btn-sm ${sel ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setSelectedTrainerId(t.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  title={`${c.active} activas / ${c.total} totales`}
                >
                  <Avatar name={t.name} size="xs" />
                  {t.name.split(' ')[0]}
                  <span className="badge badge-blue" style={{ marginLeft: '0.2rem' }}>{c.active}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Status filter + search */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div role="tablist" aria-label="Estado" style={{ display: 'inline-flex', background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '3px', gap: '3px' }}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              className={`btn btn-sm ${filter === f.value ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="form-control"
          style={{ maxWidth: '260px' }}
          placeholder="Buscar entrenador o usuario..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Unassigned students panel */}
      {unassignedStudents.length > 0 && (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h3 style={{ fontSize: '0.95rem', margin: 0 }}>🆓 Estudiantes sin entrenador activo</h3>
              <p className="text-xs text-muted" style={{ marginTop: '0.2rem' }}>
                {unassignedStudents.length} estudiante(s). Asígnalos rápidamente.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
            {unassignedStudents.slice(0, 12).map((u) => (
              <button
                key={u.id}
                className="btn btn-sm btn-ghost"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                onClick={() => { setForm({ trainerId: '', userId: String(u.id), notesText: '' }); setShowCreate(true) }}
                title={`Asignar ${u.name} a un entrenador`}
              >
                <Avatar name={u.name} size="xs" />
                {u.name.split(' ').slice(0, 2).join(' ')}
                <span style={{ color: 'var(--accent)' }}>+</span>
              </button>
            ))}
            {unassignedStudents.length > 12 && (
              <span className="text-xs text-muted" style={{ alignSelf: 'center' }}>
                y {unassignedStudents.length - 12} más...
              </span>
            )}
          </div>
        </div>
      )}

      {groups.length === 0 ? (
        <EmptyState icon="🤝" message="No hay asignaciones que coincidan con los filtros." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1rem' }}>
          {groups.map((g) => (
            <div key={g.trainerId} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.6rem' }}>
                <Avatar name={g.trainerName} size="sm" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{g.trainerName}</div>
                  <div className="text-xs text-muted">{g.items.length} asignación(es)</div>
                </div>
                <button
                  className="btn btn-sm btn-ghost"
                  title="Asignar nuevo alumno a este entrenador"
                  onClick={() => openCreate(g.trainerId)}
                  style={{ color: 'var(--accent)' }}
                >
                  +
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {g.items.map((a) => {
                  const isActive = a.active ?? a.isActive
                  return (
                    <div
                      key={a.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        padding: '0.6rem',
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)',
                        opacity: isActive ? 1 : 0.7,
                      }}
                    >
                      <Avatar name={a.userName} size="xs" />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>{a.userName ?? `Usuario #${a.userId}`}</div>
                        <div className="text-xs text-muted">
                          desde {a.assignmentDate ? new Date(a.assignmentDate).toLocaleDateString('es-CO') : '—'}
                          {!isActive && a.endDate ? ` · hasta ${new Date(a.endDate).toLocaleDateString('es-CO')}` : ''}
                        </div>
                      </div>
                      <Badge color={isActive ? 'green' : 'gray'}>{isActive ? 'Activa' : 'Inactiva'}</Badge>
                      <div style={{ display: 'flex', gap: '0.3rem', flexShrink: 0 }}>
                        {isActive ? (
                          <button
                            className="btn btn-sm btn-ghost"
                            title="Desactivar (soft delete)"
                            disabled={busy === a.id}
                            onClick={() => handleAction(a, 'deactivate')}
                          >
                            {busy === a.id ? '...' : '⏸'}
                          </button>
                        ) : (
                          <button
                            className="btn btn-sm btn-ghost"
                            title="Reactivar"
                            disabled={busy === a.id}
                            onClick={() => handleAction(a, 'reactivate')}
                            style={{ color: 'var(--accent)' }}
                          >
                            {busy === a.id ? '...' : '▶'}
                          </button>
                        )}
                        <button
                          className="btn btn-sm btn-ghost"
                          title="Eliminar permanentemente"
                          disabled={busy === a.id}
                          onClick={() => setConfirmDelete(a)}
                          style={{ color: 'var(--danger)' }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva asignación">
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
            <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>Crear asignación</Button>
          </div>
        </form>
      </Modal>

      {/* Confirm hard-delete */}
      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Eliminar permanentemente">
        {confirmDelete && (
          <>
            <p style={{ marginBottom: '0.75rem' }}>
              Vas a eliminar la asignación entre <strong>{confirmDelete.trainerName}</strong> y{' '}
              <strong>{confirmDelete.userName}</strong>.
            </p>
            <Alert type="warn">Esta acción es irreversible. Si solo quieres desvincular, usa &ldquo;Desactivar&rdquo;.</Alert>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <Button variant="danger" loading={busy === confirmDelete.id} onClick={() => handleAction(confirmDelete, 'delete')}>
                Eliminar permanente
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
