import { useNotifications } from '../../context/NotificationsContext'
import { Toast } from './Toast'

/**
 * Pila de toasts fija abajo-derecha. Lee de useNotifications() — no recibe
 * props. Cada toast se auto-cierra en 5 s desde el provider; aquí solo se
 * renderiza la pila visual.
 */
export function ToastContainer() {
  const { toasts, dismissToast } = useNotifications()

  if (!toasts.length) return null

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      style={{
        position: 'fixed',
        bottom: '1rem',
        right: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.6rem',
        zIndex: 9999,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <div key={t.id} style={{ pointerEvents: 'auto' }}>
          <Toast toast={t} onClose={() => dismissToast(t.id)} />
        </div>
      ))}
    </div>
  )
}
