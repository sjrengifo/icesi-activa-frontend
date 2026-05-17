/**
 * Button component.
 * @param {'primary'|'secondary'|'danger'|'info'|'orange'|'purple'|'ghost'} variant
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} fullWidth
 * @param {boolean} disabled
 * @param {boolean} loading
 * @param {'button'|'submit'|'reset'} type
 */
export function Button({
  variant = 'primary',
  size,
  fullWidth,
  disabled,
  loading,
  type = 'button',
  onClick,
  children,
  className = '',
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size ? `btn-${size}` : '',
    fullWidth ? 'btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <span className="spinner spinner-sm" />}
      {children}
    </button>
  )
}
