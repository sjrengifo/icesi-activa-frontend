import PropTypes from 'prop-types'
import { useState } from 'react'

/**
 * Password input with show/hide toggle button.
 * @param {{ name, value, onChange, placeholder, required, minLength }} props
 */
export function PasswordInput({ name, value, onChange, placeholder, required, minLength }) {
  const [show, setShow] = useState(false)

  return (
    <div style={{ position: 'relative' }}>
      <input
        className="form-control"
        type={show ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        style={{ paddingRight: '2.75rem' }}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        style={{
          position: 'absolute',
          right: '0.6rem',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--muted)',
          fontSize: '1rem',
          lineHeight: 1,
          padding: '0.2rem',
        }}
        aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        {show ? '🙈' : '👁️'}
      </button>
    </div>
  )
}

PasswordInput.propTypes = {
  name: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  required: PropTypes.bool,
  minLength: PropTypes.number,
}

PasswordInput.defaultProps = {
  placeholder: '••••••••',
  required: false,
  minLength: undefined,
}
