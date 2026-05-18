import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge'

const TYPE_COLOR = { CLASS: 'blue', WORKSHOP: 'purple', TOURNAMENT: 'orange', OTHER: 'gray' }
const TYPE_LABEL = { CLASS: 'Clase', WORKSHOP: 'Taller', TOURNAMENT: 'Torneo', OTHER: 'Otro' }

/**
 * Event card.
 * @param {Object} event - EventResponseDto
 * @param {boolean} isRegistered - User is already signed up
 * @param {boolean} canManage - TRAINER/ADMIN
 * @param {Function} onRegister
 * @param {Function} onCancel
 */
export function EventCard({ event, isRegistered, canManage, onRegister, onCancel }) {
  const type = event.type ?? event.eventType ?? ''
  const capacity = event.maxCapacity ?? event.capacity
  const enrolled = event.currentEnrolled ?? 0
  const pct = capacity ? Math.min((enrolled / capacity) * 100, 100) : 0
  const isFull = capacity && enrolled >= capacity

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{
        height: '80px',
        borderRadius: '8px',
        background: event.imageUrl
          ? `url(${event.imageUrl}) center/cover`
          : 'linear-gradient(135deg, var(--accent2), var(--accent3))',
        marginBottom: '0.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '2rem',
      }}>
        {!event.imageUrl && '📅'}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <h3 style={{ fontSize: '0.98rem', flex: 1 }}>{event.name ?? event.eventName}</h3>
        <Badge color={TYPE_COLOR[type] ?? 'gray'}>{TYPE_LABEL[type] ?? type}</Badge>
      </div>

      <p className="two-lines text-muted text-sm">{event.description ?? event.eventDesc}</p>

      <div className="chip-row">
        {(event.eventDate) && (
          <span className="chip">📅 {new Date(event.eventDate).toLocaleDateString('es-CO')}</span>
        )}
        {(event.durationMinutes) && <span className="chip">⏱ {event.durationMinutes} min</span>}
        {(event.priceAmount ?? event.price) > 0
          ? <span className="chip">💰 ${event.priceAmount ?? event.price}</span>
          : <span className="chip">🆓 Gratuito</span>
        }
      </div>

      {capacity && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '4px' }}>
            <span>Cupos</span>
            <span>{enrolled}/{capacity}</span>
          </div>
          <div className="capacity-bar">
            <div
              className={`capacity-bar-fill ${pct >= 100 ? 'full' : pct >= 80 ? 'near-full' : ''}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
        <Link to={`/events/${event.id}`} className="btn btn-sm btn-info" style={{ flex: 1, textAlign: 'center' }}>Ver</Link>
        {!canManage && !isRegistered && !isFull && (
          <button className="btn btn-sm btn-primary" onClick={() => onRegister(event.id)}>Inscribirse</button>
        )}
        {!canManage && isRegistered && (
          <button className="btn btn-sm btn-danger" onClick={() => onCancel(event.id)}>Cancelar</button>
        )}
        {canManage && (
          <Link to={`/events/${event.id}/edit`} className="btn btn-sm btn-purple">Editar</Link>
        )}
      </div>
    </div>
  )
}

EventCard.propTypes = {
  event: PropTypes.object.isRequired,
  isRegistered: PropTypes.bool,
  canManage: PropTypes.bool,
  onRegister: PropTypes.func,
  onCancel: PropTypes.func,
}
