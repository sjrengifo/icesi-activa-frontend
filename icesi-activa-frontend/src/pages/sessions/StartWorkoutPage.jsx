import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import * as routineApi from '../../api/routines'
import * as sessionApi from '../../api/sessions'
import * as progressApi from '../../api/progress'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Toggle } from '../../components/forms/Toggle'

export default function StartWorkoutPage() {
  const { id: routineId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [routine, setRoutine] = useState(null)
  const [details, setDetails] = useState([])
  const [session, setSession] = useState(null)
  const [progressForms, setProgressForms] = useState([])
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
          sets: ex.sets ?? '',
          reps: ex.reps ?? '',
          weight: ex.weight ?? '',
          effort: '',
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
      const s = await sessionApi.startSession({
        routineId: Number(routineId),
        userId: user?.id,
        sessionDate: new Date().toISOString().slice(0, 10),
        startTime: new Date().toISOString(),
        notes: '',
      })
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

  const handleFinish = async () => {
    setFinishing(true)
    try {
      await Promise.all(
        progressForms.map((f) =>
          progressApi.createProgress({
            exerciseId: f.exerciseId,
            sessionId: session.id,
            userId: user?.id,
            completedSets: f.sets ? Number(f.sets) : null,
            completedReps: f.reps ? Number(f.reps) : null,
            weightUsed: f.weight ? Number(f.weight) : null,
            effortLevel: f.effort ? Number(f.effort) : null,
            completedTime: f.time ? Number(f.time) : null,
            notesText: f.notes,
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

  return (
    <div className="page-mid">
      <div className="page-header">
        <div>
          <h1>{routine?.name ?? routine?.routineName}</h1>
          <p className="text-muted text-sm">{session ? '✅ Sesión en curso' : 'Lista para iniciar'}</p>
        </div>
        {!session && <Button onClick={handleStart} loading={starting}>▶ Iniciar Sesión</Button>}
        {session && <Button variant="danger" onClick={handleFinish} loading={finishing}>Finalizar Sesión</Button>}
      </div>

      {!session && (
        <Alert type="info">Presiona &ldquo;Iniciar Sesión&rdquo; para comenzar el entrenamiento y registrar tu progreso.</Alert>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
        {details.map((ex, idx) => (
          <div key={ex.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1rem' }}>💪 {ex.exerciseName}</h3>
                <div className="chip-row" style={{ marginTop: '0.3rem' }}>
                  {ex.sets && <span className="chip">{ex.sets} series</span>}
                  {ex.reps && <span className="chip">{ex.reps} reps</span>}
                  {ex.weight && <span className="chip">{ex.weight} kg</span>}
                </div>
              </div>
              {session && (
                <Toggle
                  label="Completado"
                  checked={progressForms[idx]?.completed}
                  onChange={(v) => updateForm(idx, 'completed', v)}
                />
              )}
            </div>

            {session && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                {[
                  { field: 'sets', label: 'Series', type: 'number' },
                  { field: 'reps', label: 'Reps', type: 'number' },
                  { field: 'weight', label: 'Peso (kg)', type: 'number' },
                  { field: 'effort', label: 'Esfuerzo (1-10)', type: 'number' },
                  { field: 'time', label: 'Tiempo (seg)', type: 'number' },
                ].map(({ field, label, type }) => (
                  <div key={field}>
                    <label className="form-label">{label}</label>
                    <input
                      className="form-control"
                      type={type}
                      value={progressForms[idx]?.[field] ?? ''}
                      onChange={(e) => updateForm(idx, field, e.target.value)}
                      min="0"
                      max={field === 'effort' ? 10 : undefined}
                    />
                  </div>
                ))}
                <div>
                  <label className="form-label">Notas</label>
                  <input
                    className="form-control"
                    type="text"
                    value={progressForms[idx]?.notes ?? ''}
                    onChange={(e) => updateForm(idx, 'notes', e.target.value)}
                    placeholder="Opcional"
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {session && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
          <Button variant="danger" size="lg" onClick={handleFinish} loading={finishing}>
            Finalizar y Guardar Sesión
          </Button>
        </div>
      )}
    </div>
  )
}
