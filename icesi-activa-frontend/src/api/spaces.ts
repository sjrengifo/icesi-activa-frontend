import api from './axios'

interface GetSpacesOptions {
  type?: string
  openAccess?: boolean
}

interface SpacesQueryParams {
  type?: string
  openAccess?: boolean
}

export const getSpaces = async ({ type, openAccess }: GetSpacesOptions = {}) => {
  const params: SpacesQueryParams = {}
  if (type) params.type = type
  if (openAccess !== undefined) params.openAccess = openAccess
  const res = await api.get('/spaces', { params })
  return res.data
}

export const getSpaceById = async (id: number | string) => {
  const res = await api.get(`/spaces/${id}`)
  return res.data
}

export const createSpace = async (data: Record<string, unknown>) => {
  const res = await api.post('/spaces', data)
  return res.data
}

export const updateSpace = async (id: number | string, data: Record<string, unknown>) => {
  const res = await api.put(`/spaces/${id}`, data)
  return res.data
}

export const deleteSpace = async (id: number | string) => {
  await api.delete(`/spaces/${id}`)
}
