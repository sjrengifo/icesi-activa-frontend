import api from './axios'

export const getPermissions = async () => {
  const res = await api.get('/permissions')
  return res.data
}

export const getPermissionById = async (id) => {
  const res = await api.get(`/permissions/${id}`)
  return res.data
}

export const createPermission = async (data) => {
  const res = await api.post('/permissions', data)
  return res.data
}

export const updatePermission = async (id, data) => {
  const res = await api.put(`/permissions/${id}`, data)
  return res.data
}

export const deletePermission = async (id) => {
  await api.delete(`/permissions/${id}`)
}
