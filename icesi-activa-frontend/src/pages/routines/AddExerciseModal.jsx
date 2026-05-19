import PropTypes from 'prop-types'
import { useState } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as exerciseApi from '../../api/exercises'
import { Modal } from '../../components/ui/Modal'
import { SearchBar } from '../../components/forms/SearchBar'
import { Spinner } from '../../components/ui/Spinner'
import { Button } from '../../components/ui/Button'

const WEEK_DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const DAY_LABEL = { MONDAY:'Lunes', TUESDAY:'Martes', WEDNESDAY:'Miércoles', THURSDAY:'Jueves', FRIDAY:'Viernes', SATURDAY:'Sábado', SUNDAY:'Domingo' }

/**
 * Modal to select an exercise and fill routine detail fields.
 */
export function AddExerciseModal({ open, onClose, onAdd }) {
  const { data: exercises, loading } = useFetch(exerciseApi.getExercises)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState({ orderNumber: 1, setsNumber: 3, repetitions: 10, weightValue: '', restSeconds: 60, weekDay: 'MONDAY', notesText: '' })
  const [saving, setSaving] = useState(false)

  const filtered = (exercises ?? []).filter((ex) =>
    (ex.exerciseName ?? ex.name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await onAdd({
        exerciseId: selected.id,
        orderNumber: detail.orderNumber ? Number(detail.orderNumber) : null,
        setsNumber: detail.setsNumber ? Number(detail.setsNumber) : null,
        repetitions: detail.repetitions ? Number(detail.repetitions) : null,
        weightValue: detail.weightValue ? Number(detail.weightValue) : null,
        restSeconds: detail.restSeconds ? Number(detail.restSeconds) : null,
        weekDay: detail.weekDay,
        notesText: detail.notesText || null,
      })
      onClose()
      setSelected(null)
    } finally {
      setSaving(false)
    }
  }

  const f = (e) => setDetail((d) => ({ ...d, [e.target.name]: e.target.value }))

  return (
    <Modal open={open} onClose={onClose} title="Agregar Ejercicio a Rutina">
      {loading ? <Spinner size="sm" /> : (
        <>
          <SearchBar value={search} onChange={setSearch} placeholder="Buscar ejercicio..." />
          <div style={{ maxHeight: '200px', overflowY: 'auto', margin: '0.75rem 0', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
            {filtered.map((ex) => (
              <div
                key={ex.id}
                onClick={() => setSelected(ex)}
                style={{
                  padding: '0.6rem 1rem',
                  cursor: 'pointer',
                  background: selected?.id === ex.id ? 'rgba(74,222,128,.1)' : 'transparent',
                  borderBottom: '1px solid var(--border)',
                  color: selected?.id === ex.id ? 'var(--accent)' : 'var(--text)',
                  fontSize: '0.9rem',
                  transition: 'background 0.15s',
                }}
              >
                {ex.exerciseName ?? ex.name}
              </div>
            ))}
          </div>

          {selected && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {[
                { name: 'orderNumber', label: 'Orden', type: 'number' },
                { name: 'setsNumber', label: 'Series', type: 'number' },
                { name: 'repetitions', label: 'Repeticiones', type: 'number' },
                { name: 'weightValue', label: 'Peso (kg)', type: 'number' },
                { name: 'restSeconds', label: 'Descanso (seg)', type: 'number' },
              ].map(({ name, label, type }) => (
                <div key={name}>
                  <label className="form-label">{label}</label>
                  <input className="form-control" type={type} name={name} value={detail[name]} onChange={f} min="0" />
                </div>
              ))}
              <div>
                <label className="form-label">Día</label>
                <select className="form-control" name="weekDay" value={detail.weekDay} onChange={f}>
                  {WEEK_DAYS.map((d) => <option key={d} value={d}>{DAY_LABEL[d]}</option>)}
                </select>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
            <Button onClick={handleAdd} disabled={!selected} loading={saving}>Agregar</Button>
          </div>
        </>
      )}
    </Modal>
  )
}

AddExerciseModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
}
