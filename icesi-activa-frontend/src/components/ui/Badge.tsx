import type { ReactNode } from 'react'

export type BadgeColor =
  | 'green' | 'red' | 'blue' | 'purple' | 'yellow' | 'orange' | 'cyan' | 'gray'

interface BadgeProps {
  color?: BadgeColor
  children: ReactNode
}

export function Badge({ color = 'gray', children }: BadgeProps) {
  return <span className={`badge badge-${color}`}>{children}</span>
}
