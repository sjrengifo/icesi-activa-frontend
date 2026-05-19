import PropTypes from 'prop-types'

/**
 * Empty state placeholder.
 * @param {string} icon - Emoji or icon character
 * @param {string} message
 * @param {React.ReactNode} action - Optional CTA element
 */
export function EmptyState({ icon = '📭', message = 'No hay datos disponibles', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p className="empty-state-message">{message}</p>
      {action}
    </div>
  )
}

EmptyState.propTypes = {
  icon: PropTypes.string,
  message: PropTypes.string,
  action: PropTypes.node,
}
