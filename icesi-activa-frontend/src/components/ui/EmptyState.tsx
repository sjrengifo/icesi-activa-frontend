import type { ReactNode } from 'react'

interface EmptyStateProps {
  icon?: string
  message?: string
  action?: ReactNode
}

export function EmptyState({
  icon = '📭',
  message = 'No hay datos disponibles',
  action,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <p className="empty-state-message">{message}</p>
      {action}
    </div>
  )
}
