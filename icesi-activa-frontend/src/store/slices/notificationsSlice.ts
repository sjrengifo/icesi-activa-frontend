import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { NotificationPayload, MessagePayload } from '../../types/dto'
import type { RootState } from '../types'

export interface Toast {
  id: string
  type?: string
  title?: string
  content?: string
  priorityLevel?: string
  senderId?: number
  [extra: string]: unknown
}

export interface NotificationsState {
  unreadDelta: number
  msgUnreadDelta: number
  lastNotification: NotificationPayload | null
  lastMessage: MessagePayload | null
  toasts: Toast[]
}

const initialState: NotificationsState = {
  unreadDelta: 0,
  msgUnreadDelta: 0,
  lastNotification: null,
  lastMessage: null,
  toasts: [],
}

const newToastId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

interface PushNotificationAction {
  payload: NotificationPayload
  toast: Toast
}

interface PushMessageAction {
  payload: MessagePayload
  toast: Toast
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    pushNotification: {
      reducer(state, action: PayloadAction<PushNotificationAction>) {
        state.unreadDelta += 1
        state.lastNotification = action.payload.payload
        state.toasts.push(action.payload.toast)
      },
      prepare(payload: NotificationPayload) {
        const toast: Toast = { id: newToastId(), ...payload }
        return { payload: { payload, toast } }
      },
    },
    pushMessage: {
      reducer(state, action: PayloadAction<PushMessageAction>) {
        state.msgUnreadDelta += 1
        state.lastMessage = action.payload.payload
        state.toasts.push(action.payload.toast)
      },
      prepare(payload: MessagePayload) {
        const toast: Toast = {
          id: newToastId(),
          type: 'MESSAGE_RECEIVED',
          title: payload.senderName || 'Nuevo mensaje',
          content: payload.messageContent,
          senderId: payload.senderId,
        }
        return { payload: { payload, toast } }
      },
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload)
    },
    resetUnreadDelta(state) {
      state.unreadDelta = 0
    },
    resetMsgUnreadDelta(state) {
      state.msgUnreadDelta = 0
    },
    clearTransient(state) {
      state.unreadDelta = 0
      state.msgUnreadDelta = 0
      state.lastNotification = null
      state.lastMessage = null
      state.toasts = []
    },
  },
})

export const {
  pushNotification,
  pushMessage,
  dismissToast,
  resetUnreadDelta,
  resetMsgUnreadDelta,
  clearTransient,
} = notificationsSlice.actions

// Selectores
export const selectNotifications = (s: RootState) => s.notifications
export const selectToasts = (s: RootState) => s.notifications.toasts
export const selectUnreadDelta = (s: RootState) => s.notifications.unreadDelta
export const selectMsgUnreadDelta = (s: RootState) => s.notifications.msgUnreadDelta
export const selectLastNotification = (s: RootState) => s.notifications.lastNotification
export const selectLastMessage = (s: RootState) => s.notifications.lastMessage

export default notificationsSlice.reducer
