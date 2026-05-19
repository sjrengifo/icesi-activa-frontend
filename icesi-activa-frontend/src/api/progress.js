import api from './axios'

export const getMyProgress = async () => {
  const res = await api.get('/progress/my')
  return res.data
}

export const getMyRange = async (from, to) => {
  const res = await api.get('/progress/my/range', { params: { from, to } })
  return res.data
}

export const getMyStats = async () => {
  const res = await api.get('/progress/my/stats')
  return res.data
}

export const getMyWeekly = async () => {
  const res = await api.get('/progress/my/weekly')
  return res.data
}

export const getUserProgress = async (userId) => {
  const res = await api.get(`/progress/user/${userId}`)
  return res.data
}

export const getUserStats = async (userId) => {
  const res = await api.get(`/progress/user/${userId}/stats`)
  return res.data
}

export const getUserWeekly = async (userId) => {
  const res = await api.get(`/progress/user/${userId}/weekly`)
  return res.data
}

export const getSessionProgress = async (sessionId) => {
  const res = await api.get(`/progress/session/${sessionId}`)
  return res.data
}

export const createProgress = async (data) => {
  const res = await api.post('/progress', data)
  return res.data
}

export const updateProgress = async (id, data) => {
  const res = await api.put(`/progress/${id}`, data)
  return res.data
}
