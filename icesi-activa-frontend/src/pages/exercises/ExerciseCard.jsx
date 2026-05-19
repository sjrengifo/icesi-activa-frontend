import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'

const TYPE_ICON  = { CARDIO: '❤️', STRENGTH: '💪', MOBILITY: '🧘' }
const TYPE_LABEL = { CARDIO: 'Cardio', STRENGTH: 'Fuerza', MOBILITY: 'Movilidad' }
const DIFF_COLOR = { LOW: 'green', MEDIUM: 'yellow', HIGH: 'red' }
const DIFF_LABEL = { LOW: 'Fácil', MEDIUM: 'Medio', HIGH: 'Difícil' }

/**
 * Exercise card for list views.
 * @param {Object} exercise - ExerciseResponseDto
 * @param {boolean} canManage - Show edit/delete (TRAINER/ADMIN)
 * @param {Function} onDelete
 */
export function ExerciseCard({ exercise, canManage, onDelete }) {
  const type = exercise.type ?? exercise.exerciseType ?? ''
  const difficulty = exercise.difficulty ?? exercise.difficultyLevel ?? ''

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '2rem' }}>{TYPE_ICON[type] ?? '🏋️'}</span>
        <Badge color={DIFF_COLOR[difficulty] ?? 'gray'}>{DIFF_LABEL[difficulty] ?? difficulty}</Badge>
      </div>

      <div>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>{exercise.name ?? exercise.exerciseName}</h3>
        <p className="two-lines text-muted text-sm">{exercise.description ?? exercise.exerciseDesc}</p>
      </div>

      <div className="chip-row">
        <span className="chip">{TYPE_LABEL[type] ?? type}</span>
        {(exercise.duration ?? exercise.estimatedDuration) && (
          <span className="chip">⏱ {exercise.duration ?? exercise.estimatedDuration} min</span>
        )}
        {exercise.predefined && <span className="chip">⭐ Predefinido</span>}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
        <Link to={`/exercises/${exercise.id}`} className="btn btn-sm btn-info" style={{ flex: 1, textAlign: 'center' }}>Ver</Link>
        {canManage && (
          <>
            <Link to={`/exercises/${exercise.id}/edit`} className="btn btn-sm btn-purple">Editar</Link>
            <button className="btn btn-sm btn-danger" onClick={() => onDelete(exercise.id)}>Eliminar</button>
          </>
        )}
      </div>
    </div>
  )
}

ExerciseCard.propTypes = {
  exercise: PropTypes.object.isRequired,
  canManage: PropTypes.bool,
  onDelete: PropTypes.func,
}
