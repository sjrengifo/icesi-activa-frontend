import api from './axios'

export const getEvents = async (type?: string) => {
  const params = type ? { type } : {}
  const res = await api.get('/events', { params })
  return res.data
}

export const getAllEvents = async () => {
  const res = await api.get('/events/all')
  return res.data
}

export const getMyEvents = async () => {
  const res = await api.get('/events/my')
  return res.data
}

export const getEventById = async (id) => {
  const res = await api.get(`/events/${id}`)
  return res.data
}

export const createEvent = async (data) => {
  const res = await api.post('/events', data)
  return res.data
}

export const updateEvent = async (id, data) => {
  const res = await api.put(`/events/${id}`, data)
  return res.data
}

export const deleteEvent = async (id) => {
  await api.delete(`/events/${id}`)
}

export const registerForEvent = async (id) => {
  const res = await api.post(`/events/${id}/register`)
  return res.data
}

export const cancelRegistration = async (id) => {
  await api.delete(`/events/${id}/register`)
}

export const getEventRegistrations = async (id) => {
  const res = await api.get(`/events/${id}/registrations`)
  return res.data
}
