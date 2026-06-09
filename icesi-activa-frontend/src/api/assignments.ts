import api from './axios'

export const getAssignments = async () => {
  const res = await api.get('/assignments')
  return res.data
}

export const getAssignmentById = async (id) => {
  const res = await api.get(`/assignments/${id}`)
  return res.data
}

export const getTrainerAssignments = async (trainerId) => {
  const res = await api.get(`/assignments/trainer/${trainerId}`)
  return res.data
}

export const getUserAssignment = async (userId) => {
  const res = await api.get(`/assignments/user/${userId}`)
  return res.data
}

export const checkAssignment = async (trainerId, userId) => {
  const res = await api.get('/assignments/check', { params: { trainerId, userId } })
  return res.data
}

export const createAssignment = async (data) => {
  const res = await api.post('/assignments', data)
  return res.data
}

export const updateAssignment = async (id, data) => {
  const res = await api.put(`/assignments/${id}`, data)
  return res.data
}

export const deactivateAssignment = async (id) => {
  await api.delete(`/assignments/${id}`)
}

export const reactivateAssignment = async (id) => {
  const res = await api.post(`/assignments/${id}/reactivate`)
  return res.data
}

export const hardDeleteAssignment = async (id) => {
  await api.delete(`/assignments/${id}/permanent`)
}
