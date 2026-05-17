/**
 * Loading spinner.
 * @param {'sm'|'md'|'lg'} size
 */
export function Spinner({ size = 'md' }) {
  return (
    <div className="spinner-wrapper">
      <div className={`spinner spinner-${size}`} />
    </div>
  )
}
