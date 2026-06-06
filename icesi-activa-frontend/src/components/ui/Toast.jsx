import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'

const TYPE_ICON = {
  EVENT_CREATED: '📅',
  EVENT_UPDATED: '📝',
  EVENT_CANCELLED: '❌',
  SPACE_CREATED: '🏟️',
  SPACE_UPDATED: '📝',
  SPACE_DELETED: '❌',
  SYSTEM: '🔔',
  ALERT: '⚠️',
}

/**
 * Toast individual. Visualmente alineado con el design system (var(--card),
 * var(--accent), --radius). Click → navega a /notifications. Botón × cierra.
 */
export function Toast({ toast, onClose }) {
  const navigate = useNavigate()
  const icon = TYPE_ICON[toast.type] ?? '🔔'

  const handleOpen = () => {
    navigate('/notifications')
    onClose()
  }

  return (
    <div
      role="status"
      className="toast"
      onClick={handleOpen}
      style={{
        background: 'var(--card)',
        border: '1px solid var(--accent2)',
        borderLeft: '4px solid var(--accent)',
        borderRadius: 'var(--radius)',
        padding: '0.8rem 1rem',
        minWidth: '260px',
        maxWidth: '340px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
        cursor: 'pointer',
        display: 'flex',
        gap: '0.7rem',
        alignItems: 'flex-start',
        color: 'var(--text)',
      }}
    >
      <span style={{ fontSize: '1.4rem', lineHeight: 1, flexShrink: 0 }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{toast.title}</div>
        {toast.content && (
          <div
            style={{
              color: 'var(--muted)',
              fontSize: '0.82rem',
              marginTop: '0.2rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            {toast.content}
          </div>
        )}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onClose() }}
        aria-label="Cerrar"
        style={{
          background: 'none', border: 'none', color: 'var(--muted)',
          fontSize: '1rem', cursor: 'pointer', padding: 0, lineHeight: 1,
        }}
      >
        ✕
      </button>
    </div>
  )
}

Toast.propTypes = {
  toast: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string,
    title: PropTypes.string,
    content: PropTypes.string,
  }).isRequired,
  onClose: PropTypes.func.isRequired,
}
