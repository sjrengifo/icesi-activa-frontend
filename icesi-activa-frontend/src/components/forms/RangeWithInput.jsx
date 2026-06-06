import PropTypes from 'prop-types'

/**
 * Slider + input numérico sincronizados. Comparten el mismo `value` controlado.
 * - Mover el slider actualiza el input y viceversa.
 * - El input permite teclear valores específicos sin saltar pasos del slider
 *   (queda fuera de rango cuando excede min/max).
 */
export function RangeWithInput({
  label, value, onChange, min = 0, max = 100, step = 1, suffix,
}) {
  const handle = (v) => {
    // Normaliza: '' → '' (no convertir a 0); de lo contrario Number.
    if (v === '' || v == null) { onChange(''); return }
    const n = Number(v)
    if (Number.isNaN(n)) return
    onChange(n)
  }

  // Para que el slider tenga una posición coherente cuando el input está
  // vacío usamos min como fallback visual.
  const sliderValue = value === '' || value == null
    ? min
    : Math.min(Math.max(Number(value), min), max)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.25rem' }}>
        <label className="form-label" style={{ margin: 0 }}>{label}</label>
        <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          {value === '' || value == null ? '—' : `${value}${suffix ? ` ${suffix}` : ''}`}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <input
          className="range-input"
          type="range"
          min={min}
          max={max}
          step={step}
          value={sliderValue}
          onChange={(e) => handle(e.target.value)}
          style={{ flex: 1 }}
        />
        <input
          className="form-control"
          type="number"
          min={min}
          step={step}
          value={value ?? ''}
          onChange={(e) => handle(e.target.value)}
          style={{ width: '5.5rem', textAlign: 'right' }}
        />
      </div>
    </div>
  )
}

RangeWithInput.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChange: PropTypes.func.isRequired,
  min: PropTypes.number,
  max: PropTypes.number,
  step: PropTypes.number,
  suffix: PropTypes.string,
}
