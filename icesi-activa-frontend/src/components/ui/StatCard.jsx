import PropTypes from 'prop-types'

/**
 * Stat card for dashboards.
 * @param {string} label
 * @param {string|number} value
 * @param {'green'|'cyan'|'purple'|'orange'|'red'} color
 * @param {string} icon - Emoji
 */
export function StatCard({ label, value, color = 'green', icon }) {
  const colorMap = {
    green:  'var(--accent)',
    cyan:   'var(--accent2)',
    purple: 'var(--accent3)',
    orange: 'var(--accent4)',
    red:    'var(--danger)',
  }

  return (
    <div className="stat-card">
      {icon && <span style={{ fontSize: '1.5rem' }}>{icon}</span>}
      <div className="stat-card-value" style={{ color: colorMap[color] }}>{value ?? '—'}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  )
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  color: PropTypes.string,
  icon: PropTypes.string,
}
