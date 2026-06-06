import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  unreadDelta: 0,
  msgUnreadDelta: 0,
  lastNotification: null,
  lastMessage: null,
  toasts: [],
}

const newToastId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    pushNotification: {
      reducer(state, action) {
        state.unreadDelta += 1
        state.lastNotification = action.payload.payload
        state.toasts.push(action.payload.toast)
      },
      prepare(payload) {
        const toast = { id: newToastId(), ...payload }
        return { payload: { payload, toast } }
      },
    },
    pushMessage: {
      reducer(state, action) {
        state.msgUnreadDelta += 1
        state.lastMessage = action.payload.payload
        state.toasts.push(action.payload.toast)
      },
      prepare(payload) {
        const toast = {
          id: newToastId(),
          type: 'MESSAGE_RECEIVED',
          title: payload.senderName || 'Nuevo mensaje',
          content: payload.messageContent,
          senderId: payload.senderId,
        }
        return { payload: { payload, toast } }
      },
    },
    dismissToast(state, action) {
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
export const selectNotifications = (s) => s.notifications
export const selectToasts = (s) => s.notifications.toasts
export const selectUnreadDelta = (s) => s.notifications.unreadDelta
export const selectMsgUnreadDelta = (s) => s.notifications.msgUnreadDelta
export const selectLastNotification = (s) => s.notifications.lastNotification
export const selectLastMessage = (s) => s.notifications.lastMessage

export default notificationsSlice.reducer
