import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as messagesApi from '../messages'
import { qk } from './keys'

export const useInboxQuery = () =>
  useQuery({ queryKey: qk.messages.inbox(), queryFn: messagesApi.getInbox })

export const useSentQuery = () =>
  useQuery({ queryKey: qk.messages.sent(), queryFn: messagesApi.getSent })

export const useConversationQuery = (otherUserId: number | null | undefined) =>
  useQuery({
    queryKey: qk.messages.conversation(otherUserId ?? 0),
    queryFn: () => messagesApi.getConversation(otherUserId as number),
    enabled: otherUserId != null,
  })

export const useSendMessageMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: { receiverId: number; messageContent: string }) =>
      messagesApi.sendMessage(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.messages.all() }),
  })
}

export const useMarkMessageReadMutation = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => messagesApi.markMessageRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.messages.all() }),
  })
}
