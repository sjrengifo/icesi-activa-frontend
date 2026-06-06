import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import * as routineApi from '../../api/routines'
import * as sessionApi from '../../api/sessions'
import * as progressApi from '../../api/progress'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Toggle } from '../../components/forms/Toggle'
import { RangeWithInput } from '../../components/forms/RangeWithInput'

const toNum = (v) => (v === '' || v == null ? null : Number(v))

export default function StartWorkoutPage() {
  const { id: routineId } = useParams()
  const navigate = useNavigate()

  const [routine, setRoutine] = useState(null)
  const [details, setDetails] = useState([])
  const [session, setSession] = useState(null)
  const [progressForms, setProgressForms] = useState([])
  const [expandedIdx, setExpandedIdx] = useState(null)
  const [loading, setLoading] = useState(true)
  const [starting, setStarting] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([routineApi.getRoutineById(routineId), routineApi.getRoutineDetails(routineId)])
      .then(([r, d]) => {
        setRoutine(r)
        setDetails(d)
        setProgressForms(d.map((ex) => ({
          exerciseId: ex.exerciseId,
          sets: ex.setsNumber ?? '',
          reps: ex.repetitions ?? '',
          weight: ex.weightValue ?? '',
          effort: 5,
          time: '',
          notes: '',
          completed: false,
        })))
      })
      .catch(() => setError('No se pudo cargar la rutina.'))
      .finally(() => setLoading(false))
  }, [routineId])

  const handleStart = async () => {
    setStarting(true)
    try {
      const s = await sessionApi.startSession({ routineId: Number(routineId) })
      setSession(s)
    } catch {
      setError('Error al iniciar la sesión.')
    } finally {
      setStarting(false)
    }
  }

  const updateForm = (idx, field, value) => {
    setProgressForms((prev) => prev.map((f, i) => i === idx ? { ...f, [field]: value } : f))
  }

  const fillFromRoutine = (idx) => {
    const ex = details[idx]
    setProgressForms((prev) => prev.map((f, i) => i === idx ? {
      ...f,
      sets: ex.setsNumber ?? f.sets,
      reps: ex.repetitions ?? f.reps,
      weight: ex.weightValue ?? f.weight,
      completed: true,
    } : f))
  }

  const handleFinish = async () => {
    setFinishing(true)
    try {
      await Promise.all(
        progressForms.map((f) =>
          progressApi.createProgress({
            exerciseId: f.exerciseId,
            workoutSessionId: session.id,
            completedSets: toNum(f.sets),
            completedReps: toNum(f.reps),
            weightUsed: toNum(f.weight),
            effortLevel: toNum(f.effort),
            completedTime: toNum(f.time),
            notesText: f.notes?.trim() || null,
            isCompleted: f.completed,
          })
        )
      )
      await sessionApi.endSession(session.id)
      navigate(`/sessions/${session.id}`)
    } catch {
      setError('Error al guardar el progreso.')
    } finally {
      setFinishing(false)
    }
  }

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">{error}</Alert></div>

  const completedCount = progressForms.filter((f) => f.completed).length

  return (
    <div className="page-mid" style={{ paddingBottom: session ? '5rem' : undefined }}>
      <div className="page-header">
        <div>
          <h1>{routine?.routineName ?? routine?.name}</h1>
          <p className="text-muted text-sm">
            {session
              ? `✅ Sesión en curso · ${completedCount}/${details.length} completados`
              : `${details.length} ejercicio(s) por entrenar`}
          </p>
        </div>
        {!session && <Button onClick={handleStart} loading={starting}>▶ Iniciar Sesión</Button>}
      </div>

      {!session && (
        <Alert type="info">Presiona &ldquo;Iniciar Sesión&rdquo; para comenzar el entrenamiento y registrar tu progreso.</Alert>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
        {details.map((ex, idx) => {
          const f = progressForms[idx] ?? {}
          const isExpanded = expandedIdx === idx
          return (
            <div
              key={ex.id}
              className="card"
              style={{
                borderLeft: f.completed ? '4px solid var(--accent)' : '4px solid transparent',
                transition: 'border-color 0.2s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: session ? '1rem' : 0, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>#{idx + 1}</span>
                    💪 {ex.exerciseName}
                  </h3>
                  <div className="chip-row" style={{ marginTop: '0.3rem' }}>
                    {ex.setsNumber && <span className="chip">Objetivo: {ex.setsNumber} series</span>}
                    {ex.repetitions && <span className="chip">{ex.repetitions} reps</span>}
                    {ex.weightValue && <span className="chip">{ex.weightValue} kg</span>}
                  </div>
                </div>
                {session && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-end' }}>
                    <Toggle
                      label="Completado"
                      checked={f.completed}
                      onChange={(v) => updateForm(idx, 'completed', v)}
                    />
                    {!f.completed && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        onClick={() => fillFromRoutine(idx)}
                        title="Usar valores objetivo de la rutina"
                      >
                        ✓ Igual que la rutina
                      </button>
                    )}
                  </div>
                )}
              </div>

              {session && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.9rem 1.25rem' }}>
                    <RangeWithInput
                      label="Series"
                      value={f.sets ?? ''}
                      onChange={(v) => updateForm(idx, 'sets', v)}
                      min={0} max={10} step={1}
                    />
                    <RangeWithInput
                      label="Reps"
                      value={f.reps ?? ''}
                      onChange={(v) => updateForm(idx, 'reps', v)}
                      min={0} max={30} step={1}
                    />
                    <RangeWithInput
                      label="Esfuerzo"
                      value={f.effort ?? ''}
                      onChange={(v) => updateForm(idx, 'effort', v)}
                      min={1} max={10} step={1} suffix="/ 10"
                    />
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setExpandedIdx(isExpanded ? null : idx)}
                    style={{ marginTop: '0.75rem' }}
                  >
                    {isExpanded ? '− Menos opciones' : '+ Más opciones (peso, tiempo, notas)'}
                  </button>

                  {isExpanded && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.9rem 1.25rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                      <RangeWithInput
                        label="Peso"
                        value={f.weight ?? ''}
                        onChange={(v) => updateForm(idx, 'weight', v)}
                        min={0} max={200} step={0.5} suffix="kg"
                      />
                      <div>
                        <label className="form-label">Tiempo (seg)</label>
                        <input
                          className="form-control"
                          type="number"
                          value={f.time ?? ''}
                          onChange={(e) => updateForm(idx, 'time', e.target.value)}
                          min="0"
                          placeholder="Opcional"
                        />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Notas</label>
                        <input
                          className="form-control"
                          type="text"
                          value={f.notes ?? ''}
                          onChange={(e) => updateForm(idx, 'notes', e.target.value)}
                          placeholder="Opcional"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )
        })}
      </div>

      {session && (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'var(--bg)',
            borderTop: '1px solid var(--border)',
            padding: '1rem 0',
            marginTop: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <strong style={{ color: 'var(--accent)' }}>{completedCount}</strong>
            <span className="text-muted text-sm"> de {details.length} ejercicios completados</span>
          </div>
          <Button variant="danger" size="lg" onClick={handleFinish} loading={finishing}>
            Finalizar y Guardar Sesión
          </Button>
        </div>
      )}
    </div>
  )
}
