import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as rolesApi from '../roles'
import { qk } from './keys'

export const useRolesQuery = () =>
  useQuery({ queryKey: qk.roles.list(), queryFn: rolesApi.getRoles })

export const useCreateRoleMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => rolesApi.createRole(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.roles.all() }),
  })
}

export const useUpdateRoleMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: Record<string, unknown> }) =>
      rolesApi.updateRole(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.roles.all() }),
  })
}

export const useDeleteRoleMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => rolesApi.deleteRole(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.roles.all() }),
  })
}
