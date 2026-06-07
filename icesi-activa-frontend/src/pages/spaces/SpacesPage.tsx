import { useState } from 'react'
import {
  useSpacesQuery,
  useCreateSpaceMutation,
  useUpdateSpaceMutation,
  useDeleteSpaceMutation,
} from '../../api/queries/spaces'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { Badge } from '../../components/ui/Badge'
import { FilterTabs } from '../../components/forms/FilterTabs'
import { Modal } from '../../components/ui/Modal'
import { FormField } from '../../components/forms/FormField'
import { Button } from '../../components/ui/Button'

const SPACE_TYPES = ['TODOS', 'GYM', 'POOL', 'COURT', 'FIELD', 'STUDIO', 'OTHER']

const TYPE_ICON: Record<string, string> = { GYM:'🏋️', POOL:'🏊', COURT:'🏀', FIELD:'⚽', STUDIO:'🧘', OTHER:'🏟️' }
const TYPE_COLOR: Record<string, 'green'|'blue'|'orange'|'purple'|'gray'> = {
  GYM:'green', POOL:'blue', COURT:'orange', FIELD:'green', STUDIO:'purple', OTHER:'gray',
}
const TYPE_LABEL: Record<string, string> = { GYM:'Gimnasio', POOL:'Piscina', COURT:'Cancha', FIELD:'Campo', STUDIO:'Estudio', OTHER:'Otro' }

const EMPTY_FORM = {
  spaceName: '', spaceType: 'GYM', spaceLocation: '',
  capacityNum: '' as string | number, equipmentDesc: '',
  openingTime: '', closingTime: '', requiresBooking: false,
}

type FormState = typeof EMPTY_FORM

interface Space {
  id: number
  spaceName?: string
  name?: string
  spaceType?: string
  type?: string
  spaceLocation?: string
  location?: string
  description?: string
  capacityNum?: number
  capacity?: number
  equipmentDesc?: string
  equipment?: string
  openingTime?: string
  openTime?: string
  closingTime?: string
  closeTime?: string
  requiresBooking?: boolean
}

/**
 * Vitrina del patrón TanStack Query + mutations.
 *
 *  - `useSpacesQuery` reemplaza `useFetch + spacesApi.getSpaces`.
 *  - Las tres mutations invalidan automáticamente `qk.spaces.all()` en
 *    `onSuccess`, así la lista se refresca sin `refetch()` manual.
 *  - El loading por-fila (`mutation.isPending`) reemplaza el viejo
 *    `useState(deletingId)` y `useState(saving)`.
 */
export default function SpacesPage() {
  const [activeType, setActiveType] = useState('TODOS')
  const { isAdmin, isTrainer } = useAuth()
  const canManage = isAdmin() || isTrainer()
  const canDelete = isAdmin()

  const { data: spaces, isPending, isError } = useSpacesQuery()
  const createMutation = useCreateSpaceMutation()
  const updateMutation = useUpdateSpaceMutation()
  const deleteMutation = useDeleteSpaceMutation()

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Space | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [feedback, setFeedback] = useState<{ type: '' | 'success' | 'error'; msg: string }>({ type: '', msg: '' })

  if (isPending) return <div className="page"><Spinner /></div>
  if (isError) return <div className="page"><Alert type="error">Error al cargar espacios.</Alert></div>

  const list = ((spaces as Space[] | undefined) ?? []).filter(
    (s) => activeType === 'TODOS' || (s.spaceType ?? s.type) === activeType,
  )

  const openNew = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (s: Space) => {
    setEditing(s)
    setForm({
      spaceName:       s.spaceName ?? s.name ?? '',
      spaceType:       s.spaceType ?? s.type ?? 'GYM',
      spaceLocation:   s.spaceLocation ?? s.location ?? '',
      capacityNum:     s.capacityNum ?? s.capacity ?? '',
      equipmentDesc:   s.equipmentDesc ?? s.equipment ?? '',
      openingTime:     s.openingTime ?? '',
      closingTime:     s.closingTime ?? '',
      requiresBooking: s.requiresBooking ?? false,
    })
    setModalOpen(true)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement
    const { name, value, type, checked } = target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFeedback({ type: '', msg: '' })
    const payload = {
      ...form,
      capacityNum: form.capacityNum ? Number(form.capacityNum) : null,
      openingTime: form.openingTime || null,
      closingTime: form.closingTime || null,
      spaceLocation: typeof form.spaceLocation === 'string' ? form.spaceLocation.trim() || null : null,
      equipmentDesc: typeof form.equipmentDesc === 'string' ? form.equipmentDesc.trim() || null : null,
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, data: payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      setModalOpen(false)
      setFeedback({ type: 'success', msg: editing ? 'Espacio actualizado.' : 'Espacio creado.' })
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      setFeedback({ type: 'error', msg: e?.response?.data?.message ?? 'No se pudo guardar.' })
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('¿Eliminar este espacio? Esta acción no se puede deshacer.')) return
    try {
      await deleteMutation.mutateAsync(id)
      setFeedback({ type: 'success', msg: 'Espacio eliminado.' })
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } }
      setFeedback({ type: 'error', msg: e?.response?.data?.message ?? 'No se pudo eliminar.' })
    }
  }

  const saving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="page">
      <div className="page-header">
        <h1>Espacios del Campus</h1>
        {canManage && (
          <button className="btn btn-primary" onClick={openNew}>+ Nuevo espacio</button>
        )}
      </div>

      {feedback.msg && (
        <Alert type={feedback.type === 'success' ? 'success' : 'error'} onClose={() => setFeedback({ type: '', msg: '' })}>
          {feedback.msg}
        </Alert>
      )}

      <FilterTabs
        options={SPACE_TYPES.map((t) => ({ value: t, label: t === 'TODOS' ? 'Todos' : (TYPE_LABEL[t] ?? t) }))}
        active={activeType}
        onChange={setActiveType}
      />

      {list.length === 0 ? (
        <EmptyState icon="🏟️" message="No hay espacios disponibles para este tipo." />
      ) : (
        <div className="grid-auto" style={{ marginTop: '1.5rem' }}>
          {list.map((space) => {
            const type = space.spaceType ?? space.type ?? 'OTHER'
            return (
              <div key={space.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{ fontSize: '2rem' }}>{TYPE_ICON[type] ?? '🏟️'}</span>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{space.spaceName ?? space.name}</h3>
                    <Badge color={TYPE_COLOR[type] ?? 'gray'}>{TYPE_LABEL[type] ?? type}</Badge>
                  </div>
                </div>

                {(space.spaceLocation ?? space.location ?? space.description) && (
                  <p className="text-muted text-sm">{space.spaceLocation ?? space.location ?? space.description}</p>
                )}

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {(space.capacityNum ?? space.capacity) && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Capacidad</div>
                      <div style={{ fontWeight: 600 }}>{space.capacityNum ?? space.capacity} personas</div>
                    </div>
                  )}
                  {(space.openingTime ?? space.openTime) && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Horario</div>
                      <div style={{ fontWeight: 600 }}>
                        {space.openingTime ?? space.openTime} – {space.closingTime ?? space.closeTime}
                      </div>
                    </div>
                  )}
                  {space.requiresBooking !== undefined && (
                    <div>
                      <div className="text-xs text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>Acceso</div>
                      <Badge color={space.requiresBooking ? 'orange' : 'green'}>
                        {space.requiresBooking ? 'Reserva' : 'Libre'}
                      </Badge>
                    </div>
                  )}
                </div>

                {canManage && (
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <Button variant="secondary" size="sm" onClick={() => openEdit(space)}>✎ Editar</Button>
                    {canDelete && (
                      <Button
                        variant="danger"
                        size="sm"
                        loading={deleteMutation.isPending && deleteMutation.variables === space.id}
                        onClick={() => handleDelete(space.id)}
                      >
                        ✕ Eliminar
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar espacio' : 'Nuevo espacio'}>
        <form onSubmit={handleSave} style={{ marginTop: '0.5rem' }}>
          <FormField label="Nombre" required>
            <input className="form-control" name="spaceName" value={form.spaceName} onChange={onChange} required />
          </FormField>
          <div className="form-row">
            <FormField label="Tipo">
              <select className="form-control" name="spaceType" value={form.spaceType} onChange={onChange}>
                {['GYM','POOL','COURT','FIELD','STUDIO','OTHER'].map((t) => (
                  <option key={t} value={t}>{TYPE_LABEL[t] ?? t}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Capacidad">
              <input className="form-control" type="number" name="capacityNum" value={form.capacityNum} onChange={onChange} min="1" />
            </FormField>
          </div>
          <FormField label="Ubicación">
            <input className="form-control" name="spaceLocation" value={form.spaceLocation} onChange={onChange} placeholder="Edificio, piso..." />
          </FormField>
          <FormField label="Equipamiento">
            <input className="form-control" name="equipmentDesc" value={form.equipmentDesc} onChange={onChange} placeholder="Mancuernas, máquinas..." />
          </FormField>
          <div className="form-row">
            <FormField label="Apertura">
              <input className="form-control" type="time" name="openingTime" value={form.openingTime} onChange={onChange} />
            </FormField>
            <FormField label="Cierre">
              <input className="form-control" type="time" name="closingTime" value={form.closingTime} onChange={onChange} />
            </FormField>
          </div>
          <FormField label="">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input type="checkbox" name="requiresBooking" checked={form.requiresBooking} onChange={onChange} />
              Requiere reserva previa
            </label>
          </FormField>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancelar</button>
            <Button type="submit" loading={saving}>{editing ? 'Guardar cambios' : 'Crear espacio'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
