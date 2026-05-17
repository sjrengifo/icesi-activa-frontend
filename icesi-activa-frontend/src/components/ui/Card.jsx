/**
 * Card component with optional hover glow.
 * @param {string} className - Extra CSS classes
 * @param {Function} onClick
 * @param {boolean} large - Use larger radius/padding variant
 */
export function Card({ className = '', onClick, large, children }) {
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
