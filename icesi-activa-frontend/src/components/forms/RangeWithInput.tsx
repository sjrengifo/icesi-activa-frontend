export type RangeValue = number | ''

interface RangeWithInputProps {
  label: string
  value: RangeValue | null | undefined
  onChange: (next: RangeValue) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
}

export function RangeWithInput({
  label, value, onChange, min = 0, max = 100, step = 1, suffix,
}: RangeWithInputProps) {
  const handle = (v: string | number) => {
    if (v === '' || v == null) { onChange(''); return }
    const n = Number(v)
    if (Number.isNaN(n)) return
    onChange(n)
  }

  // Slider necesita un número siempre; cuando value está vacío usamos min.
  const sliderValue = value === '' || value == null
    ? min
    : Math.min(Math.max(Number(value), min), max)

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        marginBottom: '0.25rem',
      }}>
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
