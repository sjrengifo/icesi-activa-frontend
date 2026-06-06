import type { MouseEventHandler, ReactNode } from 'react'

interface CardProps {
  className?: string
  onClick?: MouseEventHandler<HTMLDivElement>
  large?: boolean
  children: ReactNode
}

export function Card({ className = '', onClick, large, children }: CardProps) {
  return (
    <div
      className={`card ${large ? 'card-lg' : ''} ${className}`}
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      {children}
    </div>
  )
}
