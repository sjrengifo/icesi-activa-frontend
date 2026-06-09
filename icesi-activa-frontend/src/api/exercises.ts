import api from './axios'

export const getExercises = async (type?: string) => {
  const params = type ? { type } : {}
  const res = await api.get('/exercises', { params })
  return res.data
}

export const getAllExercises = async () => {
  const res = await api.get('/exercises/all')
  return res.data
}

export const getExerciseById = async (id) => {
  const res = await api.get(`/exercises/${id}`)
  return res.data
}

export const getPredefined = async () => {
  const res = await api.get('/exercises/predefined')
  return res.data
}

export const createExercise = async (data) => {
  const res = await api.post('/exercises', data)
  return res.data
}

export const updateExercise = async (id, data) => {
  const res = await api.put(`/exercises/${id}`, data)
  return res.data
}

export const deleteExercise = async (id) => {
  await api.delete(`/exercises/${id}`)
}
