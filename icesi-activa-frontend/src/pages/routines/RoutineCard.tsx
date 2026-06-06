import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'
import type { Routine } from '../../types/dto'

interface RoutineCardProps {
  routine: Routine
  canManage?: boolean
  onDelete?: (id: number) => void
  onAdopt?: ((id: number) => void) | null
}

export function RoutineCard({ routine, canManage, onDelete, onAdopt }: RoutineCardProps) {
  const isTemplate = routine.template ?? routine.isTemplate

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 style={{ fontSize: '1rem' }}>{routine.name ?? routine.routineName}</h3>
        {isTemplate && <Badge color="purple">Plantilla</Badge>}
      </div>

      {(routine.description ?? routine.routineDesc) && (
        <p className="two-lines text-muted text-sm">{routine.description ?? routine.routineDesc}</p>
      )}

      <div className="chip-row">
        {(routine.weeklyFrequency) && (
          <span className="chip">📅 {routine.weeklyFrequency}x / semana</span>
        )}
        {(routine.startDate) && (
          <span className="chip">⏱ Desde {new Date(routine.startDate).toLocaleDateString('es-CO')}</span>
        )}
        {routine.details?.length > 0 && (
          <span className="chip">💪 {routine.details.length} ejercicios</span>
        )}
        <Badge color={routine.active ?? routine.isActive ? 'green' : 'red'}>
          {routine.active ?? routine.isActive ? 'Activa' : 'Inactiva'}
        </Badge>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
        <Link to={`/routines/${routine.id}`} className="btn btn-sm btn-info" style={{ flex: 1, textAlign: 'center' }}>Ver</Link>
        {isTemplate && onAdopt && (
          <button className="btn btn-sm btn-primary" onClick={() => onAdopt(routine.id)}>Adoptar</button>
        )}
        {canManage && !isTemplate && (
          <>
            <Link to={`/routines/${routine.id}/edit`} className="btn btn-sm btn-purple">Editar</Link>
            <button className="btn btn-sm btn-danger" onClick={() => onDelete?.(routine.id)}>Eliminar</button>
          </>
        )}
      </div>
    </div>
  )
}

