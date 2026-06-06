export interface FilterTabOption {
  label: string
  value: string
}

interface FilterTabsProps {
  options: FilterTabOption[]
  active: string
  onChange: (value: string) => void
}

export function FilterTabs({ options, active, onChange }: FilterTabsProps) {
  return (
    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          style={{
            padding: '0.4rem 0.9rem',
            borderRadius: '8px',
            border: 'none',
            background: active === opt.value ? 'rgba(74,222,128,.12)' : 'transparent',
            color: active === opt.value ? 'var(--accent)' : 'var(--muted)',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '0.88rem',
            cursor: 'pointer',
            borderBottom: active === opt.value ? '2px solid var(--accent)' : '2px solid transparent',
            transition: 'all 0.2s ease',
            fontWeight: active === opt.value ? 500 : 400,
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
