import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as recsApi from '../recommendations'
import { qk } from './keys'

export const useMyRecommendationsQuery = () =>
  useQuery({
    queryKey: qk.recommendations.mine(),
    queryFn: recsApi.getMyRecommendations,
  })

export const useMyUnreadRecommendationsQuery = () =>
  useQuery({
    queryKey: [...qk.recommendations.mine(), 'unread'] as const,
    queryFn: recsApi.getMyUnreadRecommendations,
  })

export const useMyUnreadRecommendationsCountQuery = () =>
  useQuery({
    queryKey: qk.recommendations.unreadCount(),
    queryFn: recsApi.getMyUnreadCount,
  })

export const useUserRecommendationsQuery = (userId: number | null | undefined) =>
  useQuery({
    queryKey: qk.recommendations.byUser(userId ?? 0),
    queryFn: () => recsApi.getUserRecommendations(userId as number),
    enabled: userId != null,
  })

export const useTrainerRecommendationsQuery = (trainerId: number | null | undefined) =>
  useQuery({
    queryKey: qk.recommendations.byTrainer(trainerId ?? 0),
    queryFn: () => recsApi.getByTrainer(trainerId as number),
    enabled: trainerId != null,
  })

export const useCreateRecommendationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => recsApi.createRecommendation(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.recommendations.all() }),
  })
}

export const useUpdateRecommendationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      recsApi.updateRecommendation(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.recommendations.all() }),
  })
}

export const useDeleteRecommendationMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => recsApi.deleteRecommendation(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.recommendations.all() }),
  })
}

export const useMarkRecommendationReadMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => recsApi.markRecommendationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.recommendations.all() }),
  })
}
