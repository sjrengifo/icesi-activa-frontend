import api from './axios'

export const getSpaces = async () => {
  const res = await api.get('/spaces')
  return res.data
}

export const getSpaceById = async (id) => {
  const res = await api.get(`/spaces/${id}`)
  return res.data
}

export const createSpace = async (data) => {
  const res = await api.post('/spaces', data)
  return res.data
}

export const updateSpace = async (id, data) => {
  const res = await api.put(`/spaces/${id}`, data)
  return res.data
}

export const deleteSpace = async (id) => {
  await api.delete(`/spaces/${id}`)
}
