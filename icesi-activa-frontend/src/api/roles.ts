import api from './axios'

export const getRoles = async () => {
  const res = await api.get('/roles')
  return res.data
}

export const getRoleById = async (id) => {
  const res = await api.get(`/roles/${id}`)
  return res.data
}

export const getRolePermissions = async (id) => {
  const res = await api.get(`/roles/${id}/permissions`)
  return res.data
}

export const getActiveRoles = async () => {
  const res = await api.get('/roles/active')
  return res.data
}

export const createRole = async (data) => {
  const res = await api.post('/roles', data)
  return res.data
}

export const updateRole = async (id, data) => {
  const res = await api.put(`/roles/${id}`, data)
  return res.data
}

export const deleteRole = async (id) => {
  await api.delete(`/roles/${id}`)
}

export const addPermissionToRole = async (roleId, permId) => {
  const res = await api.post(`/roles/${roleId}/permissions/${permId}`)
  return res.data
}

export const removePermissionFromRole = async (roleId, permId) => {
  await api.delete(`/roles/${roleId}/permissions/${permId}`)
}
