import apiClient from './client'
import type { Chat, ChatParticipant } from '@/types'

export async function getChats(): Promise<Chat[]> {
  const { data } = await apiClient.get<Chat[]>('/chats')
  return data
}

export async function getChat(id: string): Promise<Chat> {
  const { data } = await apiClient.get<Chat>(`/chats/${id}`)
  return data
}

export async function createChat(
  participantEmail?: string,
  participantId?: string
): Promise<Chat> {
  const payload: { participant_email?: string; participant_id?: string } = {}
  if (participantId) {
    payload.participant_id = participantId
  } else if (participantEmail) {
    payload.participant_email = participantEmail
  } else {
    throw new Error('Either participantEmail or participantId must be provided')
  }
  
  const { data } = await apiClient.post<Chat>('/chats', payload)
  return data
}

export async function getChatMessages(
  chatId: string
): Promise<any[]> {
  const { data } = await apiClient.get(`/chats/${chatId}/messages`)
  return data
}

