import api from './axios'

export const getMyRecommendations = async () => {
  const res = await api.get('/recommendations/my')
  return res.data
}

export const getMyUnreadRecommendations = async () => {
  const res = await api.get('/recommendations/my/unread')
  return res.data
}

export const getMyUnreadCount = async () => {
  const res = await api.get('/recommendations/my/unread/count')
  return res.data
}

export const getUserRecommendations = async (userId) => {
  const res = await api.get(`/recommendations/user/${userId}`)
  return res.data
}

export const getByTrainer = async (trainerId) => {
  const res = await api.get(`/recommendations/by-trainer/${trainerId}`)
  return res.data
}

export const createRecommendation = async (data) => {
  const res = await api.post('/recommendations', data)
  return res.data
}

export const updateRecommendation = async (id, data) => {
  const res = await api.put(`/recommendations/${id}`, data)
  return res.data
}

export const markRecommendationRead = async (id) => {
  const res = await api.post(`/recommendations/${id}/read`)
  return res.data
}

export const deleteRecommendation = async (id) => {
  await api.delete(`/recommendations/${id}`)
}
