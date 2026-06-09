export type SpinnerSize = 'sm' | 'md' | 'lg'

interface SpinnerProps {
  size?: SpinnerSize
}

export function Spinner({ size = 'md' }: SpinnerProps) {
  return (
    <div className="spinner-wrapper">
      <div className={`spinner spinner-${size}`} />
    </div>
  )
}
