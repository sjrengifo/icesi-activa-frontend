import PropTypes from 'prop-types'

/**
 * Search input with magnifier icon.
 * @param {string} value
 * @param {Function} onChange
 * @param {string} placeholder
 */
export function SearchBar({ value, onChange, placeholder = 'Buscar...' }) {
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <span style={{
        position: 'absolute',
        left: '0.75rem',
        color: 'var(--muted)',
        fontSize: '1rem',
        pointerEvents: 'none',
      }}>
        🔍
      </span>
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: '2.2rem' }}
      />
    </div>
  )
}

SearchBar.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
}
