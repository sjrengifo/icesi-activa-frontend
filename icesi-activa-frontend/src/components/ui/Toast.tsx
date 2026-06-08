import { useNavigate } from 'react-router-dom'
import type { Toast as ToastModel } from '../../store/slices/notificationsSlice'

const TYPE_ICON: Record<string, string> = {
  EVENT_CREATED: '📅',
  EVENT_UPDATED: '📝',
  EVENT_CANCELLED: '❌',
  SPACE_CREATED: '🏟️',
  SPACE_UPDATED: '📝',
  SPACE_DELETED: '❌',
  MESSAGE_RECEIVED: '💬',
  SYSTEM: '🔔',
  ALERT: '⚠️',
}

const isMessageToast = (type?: string) => type === 'MESSAGE_RECEIVED'

interface ToastProps {
  toast: ToastModel
  onClose: () => void
}

/**
 * Vitrina TailwindCSS v4: este componente antes tenía ~30 líneas de
 * `style={{ ... }}` inline. Ahora todo el layout y el theming va por
 * utilidades Tailwind que apuntan a nuestros tokens (`bg-card`,
 * `text-text`, `text-muted`, `border-accent2`, `rounded-app`).
 *
 * El color del borde lateral cambia según el tipo (mensajes en morado,
 * resto en verde). Como Tailwind no permite clases dinámicas concatenadas,
 * pre-computamos las dos variantes como literales completos para que el
 * tree-shaker las incluya.
 */
export function Toast({ toast, onClose }: ToastProps) {
  const navigate = useNavigate()
  const icon = TYPE_ICON[toast.type ?? ''] ?? '🔔'
  const isMessage = isMessageToast(toast.type)

  const borderClasses = isMessage
    ? 'border-accent3 border-l-4 border-l-accent3'
    : 'border-accent2 border-l-4 border-l-accent'

  const handleOpen = () => {
    navigate(isMessage ? '/messages' : '/notifications')
    onClose()
  }

  return (
    <div
      role="status"
      className={`toast bg-card text-text rounded-app cursor-pointer flex items-start gap-3 px-4 py-3 min-w-[260px] max-w-[340px] shadow-[0_8px_24px_rgba(0,0,0,0.35)] border ${borderClasses}`}
      onClick={handleOpen}
    >
      <span className="text-2xl leading-none shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-[0.92rem]">{toast.title}</div>
        {toast.content && (
          <div className="text-muted text-[0.82rem] mt-1.5 overflow-hidden text-ellipsis line-clamp-2">
            {toast.content}
          </div>
        )}
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onClose() }}
        aria-label="Cerrar"
        className="bg-transparent border-none text-muted text-base cursor-pointer p-0 leading-none"
      >
        ✕
      </button>
    </div>
  )
}
