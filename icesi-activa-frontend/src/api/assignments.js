import api from './axios'

export const getAssignments = async () => {
  const res = await api.get('/assignments')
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

export const createAssignment = async (data) => {
  const res = await api.post('/assignments', data)
  return res.data
}

export const deactivateAssignment = async (id) => {
  await api.delete(`/assignments/${id}`)
}
