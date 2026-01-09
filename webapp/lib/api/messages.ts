import apiClient from './client'
import type { SendMessageRequest, SendMessageResponse } from '@/types'

export async function sendMessage(
  request: SendMessageRequest
): Promise<SendMessageResponse> {
  const { data } = await apiClient.post<SendMessageResponse>(
    '/messages/send',
    request
  )
  return data
}

export async function markChatAsRead(chatId: string): Promise<void> {
  await apiClient.post(`/chats/${chatId}/mark-read`)
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  await apiClient.post(`/messages/${messageId}/mark-read`)
}

