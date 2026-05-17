import api from './axios'

export const getMyRoutines = async () => {
  const res = await api.get('/routines')
  return res.data
}

export const getAllRoutines = async () => {
  const res = await api.get('/routines/all')
  return res.data
}

export const getTemplates = async () => {
  const res = await api.get('/routines/templates')
  return res.data
}

export const getRoutineById = async (id) => {
  const res = await api.get(`/routines/${id}`)
  return res.data
}

export const getUserRoutines = async (userId) => {
  const res = await api.get(`/routines/user/${userId}`)
  return res.data
}

export const createRoutine = async (data) => {
  const res = await api.post('/routines', data)
  return res.data
}

export const updateRoutine = async (id, data) => {
  const res = await api.put(`/routines/${id}`, data)
  return res.data
}

export const deleteRoutine = async (id) => {
  await api.delete(`/routines/${id}`)
}

export const getRoutineDetails = async (id) => {
  const res = await api.get(`/routines/${id}/details`)
  return res.data
}

export const addExerciseToRoutine = async (id, data) => {
  const res = await api.post(`/routines/${id}/exercises`, data)
  return res.data
}

export const removeExerciseFromRoutine = async (routineId, detailId) => {
  await api.delete(`/routines/${routineId}/exercises/${detailId}`)
}

export const adoptTemplate = async (templateId) => {
  const res = await api.post(`/routines/${templateId}/adopt`)
  return res.data
}
