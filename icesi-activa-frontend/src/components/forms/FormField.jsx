import PropTypes from 'prop-types'

/**
 * Form field wrapper with label and error.
 * @param {string} label
 * @param {string} error
 * @param {boolean} required
 */
export function FormField({ label, error, required, children }) {
  return (
    <div className="form-group">
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      {children}
      {error && <span className="form-error">{error}</span>}
    </div>
  )
}

FormField.propTypes = {
  label: PropTypes.string,
  error: PropTypes.string,
  required: PropTypes.bool,
  children: PropTypes.node.isRequired,
}
