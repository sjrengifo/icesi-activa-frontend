import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as notifApi from '../notifications'
import { qk } from './keys'

export const useMyNotificationsQuery = () =>
  useQuery({
    queryKey: qk.notifications.mine(),
    queryFn: notifApi.getMyNotifications,
  })

export const useMarkNotificationReadMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => notifApi.markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all() }),
  })
}

export const useMarkAllNotificationsReadMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => notifApi.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.notifications.all() }),
  })
}
