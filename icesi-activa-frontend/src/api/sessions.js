import api from './axios'

export const getMySessions = async () => {
  const res = await api.get('/sessions/my')
  return res.data
}

export const getMyRecentSessions = async () => {
  const res = await api.get('/sessions/my/recent')
  return res.data
}

export const getMySessionStats = async () => {
  const res = await api.get('/sessions/my/stats')
  return res.data
}

export const getUserSessions = async (userId) => {
  const res = await api.get(`/sessions/user/${userId}`)
  return res.data
}

export const getSessionById = async (id) => {
  const res = await api.get(`/sessions/${id}`)
  return res.data
}

export const startSession = async (data) => {
  const res = await api.post('/sessions/start', data)
  return res.data
}

export const endSession = async (id) => {
  const res = await api.post(`/sessions/${id}/end`)
  return res.data
}

export const updateSession = async (id, data) => {
  const res = await api.put(`/sessions/${id}`, data)
  return res.data
}
