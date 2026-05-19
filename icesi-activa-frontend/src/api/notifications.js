import api from './axios'

export const getMyNotifications = async () => {
  const res = await api.get('/notifications/my')
  return res.data
}

export const getMyUnread = async () => {
  const res = await api.get('/notifications/my/unread')
  return res.data
}

export const getUnreadCount = async () => {
  const res = await api.get('/notifications/my/unread/count')
  return res.data
}

export const markNotificationRead = async (id) => {
  const res = await api.post(`/notifications/${id}/read`)
  return res.data
}

export const markAllRead = async () => {
  await api.post('/notifications/my/read-all')
}

export const createNotification = async (data) => {
  const res = await api.post('/notifications', data)
  return res.data
}

export const broadcast = async (data) => {
  const res = await api.post('/notifications/broadcast', data)
  return res.data
}

export const deleteNotification = async (id) => {
  await api.delete(`/notifications/${id}`)
}
