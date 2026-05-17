import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import * as exerciseApi from '../../api/exercises'
import { Spinner } from '../../components/ui/Spinner'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'

const TYPE_ICON  = { CARDIO: '❤️', STRENGTH: '💪', MOBILITY: '🧘' }
const TYPE_LABEL = { CARDIO: 'Cardio', STRENGTH: 'Fuerza', MOBILITY: 'Movilidad' }
const DIFF_COLOR = { LOW: 'green', MEDIUM: 'yellow', HIGH: 'red' }
const DIFF_LABEL = { LOW: 'Fácil', MEDIUM: 'Medio', HIGH: 'Difícil' }

export default function ExerciseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isTrainer } = useAuth()
  const { data: ex, loading, error } = useFetch(() => exerciseApi.getExerciseById(id), [id])

  if (loading) return <div className="page"><Spinner /></div>
  if (error) return <div className="page"><Alert type="error">No se pudo cargar el ejercicio.</Alert></div>
  if (!ex) return null

  const type = ex.type ?? ex.exerciseType ?? ''
  const difficulty = ex.difficulty ?? ex.difficultyLevel ?? ''

  return (
    <div className="page-mid">
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: '1.5rem' }}>
        ← Volver
      </button>

      <div className="card card-lg">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '3rem' }}>{TYPE_ICON[type] ?? '🏋️'}</span>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '1.75rem' }}>{ex.name ?? ex.exerciseName}</h1>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <Badge color="blue">{TYPE_LABEL[type] ?? type}</Badge>
              <Badge color={DIFF_COLOR[difficulty] ?? 'gray'}>{DIFF_LABEL[difficulty] ?? difficulty}</Badge>
              {ex.predefined && <Badge color="yellow">⭐ Predefinido</Badge>}
            </div>
          </div>
          {isTrainer() && (
            <Link to={`/exercises/${ex.id}/edit`} className="btn btn-purple btn-sm">Editar</Link>
          )}
        </div>

        <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card">
            <div className="stat-card-value" style={{ color: 'var(--accent2)', fontSize: '1.25rem' }}>
              {ex.duration ?? ex.estimatedDuration ?? '—'} min
            </div>
            <div className="stat-card-label">Duración estimada</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-value" style={{ color: 'var(--accent3)', fontSize: '1.1rem' }}>
              {ex.createdByName ?? 'Sistema'}
            </div>
            <div className="stat-card-label">Creado por</div>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <p className="form-label" style={{ marginBottom: '0.5rem' }}>Descripción</p>
          <p style={{ lineHeight: 1.7, color: 'var(--text)' }}>{ex.description ?? ex.exerciseDesc}</p>
        </div>

        {(ex.videoUrl) && (
          <a href={ex.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-info">
            ▶ Ver Video Demostrativo
          </a>
        )}
      </div>
    </div>
  )
}
