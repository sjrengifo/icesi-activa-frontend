import PropTypes from 'prop-types'

/**
 * Alert component.
 * @param {'success'|'error'|'warn'|'info'} type
 * @param {Function} onClose - Optional close handler
 */
export function Alert({ type = 'info', onClose, children }) {
  const icons = {
    success: '✓',
    error: '✕',
    warn: '⚠',
    info: 'ℹ',
  }

  return (
    <div className={`alert alert-${type}`}>
      <span>{icons[type]}</span>
      <span style={{ flex: 1 }}>{children}</span>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', fontSize: '1rem' }}
        >
          ✕
        </button>
      )}
    </div>
  )
}

Alert.propTypes = {
  type: PropTypes.oneOf(['success', 'error', 'warn', 'info']),
  onClose: PropTypes.func,
  children: PropTypes.node.isRequired,
}
