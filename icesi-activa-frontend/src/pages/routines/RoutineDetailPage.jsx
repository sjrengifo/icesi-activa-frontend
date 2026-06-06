import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as routineApi from '../../api/routines'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/EmptyState'
import { AddExerciseModal } from './AddExerciseModal'

const DAY_LABEL = { MONDAY:'Lunes', TUESDAY:'Martes', WEDNESDAY:'Miércoles', THURSDAY:'Jueves', FRIDAY:'Viernes', SATURDAY:'Sábado', SUNDAY:'Domingo' }

export default function RoutineDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { data: routine, loading: rLoading, error: rError } = useFetch(() => routineApi.getRoutineById(id), [id])
  const { data: details, loading: dLoading, refetch: refetchDetails } = useFetch(() => routineApi.getRoutineDetails(id), [id])

  const [showAddModal, setShowAddModal] = useState(false)
  const [removingId, setRemovingId] = useState(null)

  const isOwner = routine?.owner?.id === user?.id || routine?.ownerId === user?.id

  const handleAddExercise = async (data) => {
    await routineApi.addExerciseToRoutine(id, data)
    refetchDetails()
  }

  const handleRemoveExercise = async (detailId) => {
    setRemovingId(detailId)
    try {
      await routineApi.removeExerciseFromRoutine(id, detailId)
      refetchDetails()
    } finally {
      setRemovingId(null)
    }
  }

  if (rLoading || dLoading) return <div className="page"><Spinner /></div>
  if (rError) return <div className="page"><Alert type="error">Error al cargar la rutina.</Alert></div>
  if (!routine) return null

  return (
    <div className="page">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>← Volver</button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <h1 style={{ fontSize: '1.75rem' }}>{routine.name ?? routine.routineName}</h1>
            {(routine.template ?? routine.isTemplate) && <Badge color="purple">Plantilla</Badge>}
            <Badge color={(routine.active ?? routine.isActive) ? 'green' : 'red'}>
              {(routine.active ?? routine.isActive) ? 'Activa' : 'Inactiva'}
            </Badge>
          </div>
          {(routine.description ?? routine.routineDesc) && (
            <p style={{ color: 'var(--muted)', marginTop: '0.4rem' }}>{routine.description ?? routine.routineDesc}</p>
          )}
          <div className="chip-row" style={{ marginTop: '0.75rem' }}>
            {routine.weeklyFrequency && <span className="chip">📅 {routine.weeklyFrequency}x por semana</span>}
            {routine.startDate && <span className="chip">▶ {new Date(routine.startDate).toLocaleDateString('es-CO')}</span>}
            {routine.endDate && <span className="chip">◀ {new Date(routine.endDate).toLocaleDateString('es-CO')}</span>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {isOwner && <Link to={`/routines/${id}/edit`} className="btn btn-purple btn-sm">Editar</Link>}
          <Link to={`/routines/${id}/session`} className="btn btn-primary">▶ Iniciar Sesión</Link>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="section-title">Ejercicios</div>
        {isOwner && (
          <button className="btn btn-secondary btn-sm" onClick={() => setShowAddModal(true)}>+ Agregar Ejercicio</button>
        )}
      </div>

      {details?.length === 0 ? (
        <EmptyState icon="💪" message="Esta rutina no tiene ejercicios aún." />
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Ejercicio</th>
                <th>Día</th>
                <th>Series</th>
                <th>Reps</th>
                <th>Peso</th>
                <th>Descanso</th>
                {isOwner && <th />}
              </tr>
            </thead>
            <tbody>
              {(details ?? []).sort((a, b) => (a.orderNumber ?? 0) - (b.orderNumber ?? 0)).map((d) => (
                <tr key={d.id}>
                  <td style={{ color: 'var(--muted)' }}>{d.orderNumber}</td>
                  <td style={{ fontWeight: 500 }}>{d.exerciseName}</td>
                  <td><span className="badge badge-blue">{DAY_LABEL[d.weekDay] ?? d.weekDay ?? '—'}</span></td>
                  <td>{d.setsNumber ?? '—'}</td>
                  <td>{d.repetitions ?? '—'}</td>
                  <td>{d.weightValue ? `${d.weightValue} kg` : '—'}</td>
                  <td>{d.restSeconds ? `${d.restSeconds}s` : '—'}</td>
                  {isOwner && (
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleRemoveExercise(d.id)}
                        disabled={removingId === d.id}
                      >
                        {removingId === d.id ? '...' : '✕'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddExerciseModal open={showAddModal} onClose={() => setShowAddModal(false)} onAdd={handleAddExercise} />
    </div>
  )
}
