import PropTypes from 'prop-types'
import { useState, useEffect } from 'react'
import { useFetch } from '../../hooks/useFetch'
import * as exerciseApi from '../../api/exercises'
import { Modal } from '../../components/ui/Modal'
import { SearchBar } from '../../components/forms/SearchBar'
import { Spinner } from '../../components/ui/Spinner'
import { Button } from '../../components/ui/Button'

const WEEK_DAYS = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY']
const DAY_LABEL = { MONDAY:'Lunes', TUESDAY:'Martes', WEDNESDAY:'Miércoles', THURSDAY:'Jueves', FRIDAY:'Viernes', SATURDAY:'Sábado', SUNDAY:'Domingo' }

const DEFAULT_DETAIL = {
  orderNumber: 1, setsNumber: 3, repetitions: 10,
  weightValue: '', restSeconds: 60, weekDay: 'MONDAY', notesText: '',
}

const toNumberOrNull = (v) => {
  if (v === '' || v === null || v === undefined) return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/**
 * Modal to select an exercise and fill routine detail fields.
 */
export function AddExerciseModal({ open, onClose, onAdd }) {
  const { data: exercises, loading } = useFetch(exerciseApi.getExercises)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [detail, setDetail] = useState(DEFAULT_DETAIL)
  const [saving, setSaving] = useState(false)

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setDetail(DEFAULT_DETAIL)
      setSelected(null)
      setSearch('')
    }
  }, [open])

  const filtered = (exercises ?? []).filter((ex) =>
    (ex.exerciseName ?? ex.name ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    if (!selected) return
    setSaving(true)
    try {
      await onAdd({
        exerciseId: selected.id,
        orderNumber: toNumberOrNull(detail.orderNumber) ?? 1,
        setsNumber: toNumberOrNull(detail.setsNumber),
        repetitions: toNumberOrNull(detail.repetitions),
        weightValue: toNumberOrNull(detail.weightValue),
        restSeconds: toNumberOrNull(detail.restSeconds),
        weekDay: detail.weekDay,
        notesText: detail.notesText?.trim() || null,
      })
      onClose()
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
                { name: 'orderNumber', label: 'Orden', min: 1 },
                { name: 'setsNumber', label: 'Series', min: 1 },
                { name: 'repetitions', label: 'Repeticiones', min: 1 },
                { name: 'weightValue', label: 'Peso (kg)', min: 0, step: '0.5' },
                { name: 'restSeconds', label: 'Descanso (seg)', min: 0 },
              ].map(({ name, label, min, step }) => (
                <div key={name}>
                  <label className="form-label">{label}</label>
                  <input
                    className="form-control"
                    type="number"
                    name={name}
                    value={detail[name]}
                    onChange={f}
                    min={min}
                    step={step ?? 1}
                  />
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
