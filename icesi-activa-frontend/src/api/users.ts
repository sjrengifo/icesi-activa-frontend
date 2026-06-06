import api from './axios'

export const getUsers = async () => {
  const res = await api.get('/users')
  return res.data
}

export const getUserById = async (id) => {
  const res = await api.get(`/users/${id}`)
  return res.data
}

export const getUsersByRole = async (roleName) => {
  const res = await api.get(`/users/role/${roleName}`)
  return res.data
}

export const getActiveUsers = async () => {
  const res = await api.get('/users/active')
  return res.data
}

export const createUser = async (data) => {
  const res = await api.post('/users', data)
  return res.data
}

export const updateUser = async (id, data) => {
  const res = await api.put(`/users/${id}`, data)
  return res.data
}

export const deleteUser = async (id) => {
  await api.delete(`/users/${id}`)
}

export const activateUser = async (id) => {
  const res = await api.post(`/users/${id}/activate`)
  return res.data
}

export const assignRole = async (userId, roleId) => {
  const res = await api.post(`/users/${userId}/roles/${roleId}`)
  return res.data
}

export const removeRole = async (userId, roleId) => {
  await api.delete(`/users/${userId}/roles/${roleId}`)
}
