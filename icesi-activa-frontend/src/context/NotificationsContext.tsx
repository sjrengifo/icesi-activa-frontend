import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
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
  const dispatch = useAppDispatch()

  const unreadDelta = useAppSelector(selectUnreadDelta)
  const msgUnreadDelta = useAppSelector(selectMsgUnreadDelta)
  const lastNotification = useAppSelector(selectLastNotification)
  const lastMessage = useAppSelector(selectLastMessage)
  const toasts = useAppSelector(selectToasts)

  const dismissToast = useCallback(
    (id: string) => dispatch(dismissToastAction(id)),
    [dispatch],
  )
  const resetUnreadDelta = useCallback(
    () => dispatch(resetUnreadDeltaAction()),
    [dispatch],
  )
  const resetMsgUnreadDelta = useCallback(
    () => dispatch(resetMsgUnreadDeltaAction()),
    [dispatch],
  )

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
