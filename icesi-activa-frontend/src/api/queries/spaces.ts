import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as spacesApi from '../spaces'
import { qk } from './keys'

interface SpacesFilters {
  type?: string
  openAccess?: boolean
}

export const useSpacesQuery = (filters?: SpacesFilters) =>
  useQuery({
    queryKey: qk.spaces.list(filters),
    queryFn: () => spacesApi.getSpaces(filters),
  })

export const useSpaceQuery = (id: number | string | null | undefined) =>
  useQuery({
    queryKey: qk.spaces.byId(id ?? 0),
    queryFn: () => spacesApi.getSpaceById(id as number | string),
    enabled: id != null,
  })

export const useCreateSpaceMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => spacesApi.createSpace(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.spaces.all() }),
  })
}

export const useUpdateSpaceMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: Record<string, unknown> }) =>
      spacesApi.updateSpace(id, data),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: qk.spaces.all() })
      qc.invalidateQueries({ queryKey: qk.spaces.byId(vars.id) })
    },
  })
}

export const useDeleteSpaceMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => spacesApi.deleteSpace(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.spaces.all() }),
  })
}
