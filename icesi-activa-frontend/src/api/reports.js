import api from './axios'

export const getMyReports = async () => {
  const res = await api.get('/reports/my')
  return res.data
}

export const getUserReports = async (userId) => {
  const res = await api.get(`/reports/user/${userId}`)
  return res.data
}

export const generateReport = async (data) => {
  const res = await api.post('/reports/generate', data)
  return res.data
}
