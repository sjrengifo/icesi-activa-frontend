export type StatColor = 'green' | 'cyan' | 'purple' | 'orange' | 'red'

interface StatCardProps {
  label: string
  value: string | number | null | undefined
  color?: StatColor
  icon?: string
}

const COLOR_MAP: Record<StatColor, string> = {
  green:  'var(--accent)',
  cyan:   'var(--accent2)',
  purple: 'var(--accent3)',
  orange: 'var(--accent4)',
  red:    'var(--danger)',
}

export function StatCard({ label, value, color = 'green', icon }: StatCardProps) {
  return (
    <div className="stat-card">
      {icon && <span style={{ fontSize: '1.5rem' }}>{icon}</span>}
      <div className="stat-card-value" style={{ color: COLOR_MAP[color] }}>
        {value ?? '—'}
      </div>
      <div className="stat-card-label">{label}</div>
    </div>
  )
}
