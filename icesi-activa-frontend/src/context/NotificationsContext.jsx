import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  dismissToast as dismissToastAction,
  resetUnreadDelta as resetUnreadDeltaAction,
  resetMsgUnreadDelta as resetMsgUnreadDeltaAction,
  selectToasts,
  selectUnreadDelta,
  selectMsgUnreadDelta,
  selectLastNotification,
  selectLastMessage,
} from '../store/slices/notificationsSlice'

/**
 * Hook de compatibilidad. Misma firma que tenía `useNotifications` en el
 * antiguo Context API, pero respaldado por Redux. Los archivos consumidores
 * (Navbar, ToastContainer, MessagesPage, NotificationsPage, useUnreadCounts)
 * no necesitan cambios.
 */
export function useNotifications() {
  const dispatch = useDispatch()

  const unreadDelta = useSelector(selectUnreadDelta)
  const msgUnreadDelta = useSelector(selectMsgUnreadDelta)
  const lastNotification = useSelector(selectLastNotification)
  const lastMessage = useSelector(selectLastMessage)
  const toasts = useSelector(selectToasts)

  const dismissToast = useCallback((id) => dispatch(dismissToastAction(id)), [dispatch])
  const resetUnreadDelta = useCallback(() => dispatch(resetUnreadDeltaAction()), [dispatch])
  const resetMsgUnreadDelta = useCallback(() => dispatch(resetMsgUnreadDeltaAction()), [dispatch])

  return {
    unreadDelta,
    lastNotification,
    msgUnreadDelta,
    lastMessage,
    toasts,
    dismissToast,
    resetUnreadDelta,
    resetMsgUnreadDelta,
  }
}
