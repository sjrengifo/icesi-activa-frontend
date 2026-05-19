import api from './axios'

export const getMessageById = async (id) => {
  const res = await api.get(`/messages/${id}`)
  return res.data
}

export const getInbox = async () => {
  const res = await api.get('/messages/inbox')
  return res.data
}

export const getSent = async () => {
  const res = await api.get('/messages/sent')
  return res.data
}

export const getConversation = async (otherUserId) => {
  const res = await api.get(`/messages/conversation/${otherUserId}`)
  return res.data
}

export const getUnreadCount = async () => {
  const res = await api.get('/messages/unread/count')
  return res.data
}

export const sendMessage = async (data) => {
  const res = await api.post('/messages', data)
  return res.data
}

export const replyToMessage = async (id, content) => {
  const res = await api.post(`/messages/${id}/reply`, { content })
  return res.data
}

export const markMessageRead = async (id) => {
  const res = await api.post(`/messages/${id}/read`)
  return res.data
}

export const deleteMessage = async (id) => {
  await api.delete(`/messages/${id}`)
}
