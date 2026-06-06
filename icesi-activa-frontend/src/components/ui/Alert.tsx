import type { ReactNode } from 'react'

export type AlertType = 'success' | 'error' | 'warn' | 'info'

interface AlertProps {
  type?: AlertType
  onClose?: () => void
  children: ReactNode
}

const ICONS: Record<AlertType, string> = {
  success: '✓',
  error: '✕',
  warn: '⚠',
  info: 'ℹ',
}

export function Alert({ type = 'info', onClose, children }: AlertProps) {
  return (
    <div className={`alert alert-${type}`}>
      <span>{ICONS[type]}</span>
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
