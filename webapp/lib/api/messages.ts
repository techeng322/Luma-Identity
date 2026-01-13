import apiClient from './client'
import { API_URL } from '@/lib/constants'
import type { SendMessageRequest, SendMessageResponse } from '@/types'

const MAX_FILE_SIZE = 3 * 1024 * 1024 // 3MB in bytes

export function validateFileSize(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds maximum allowed size of 3MB. Your file is ${(file.size / (1024 * 1024)).toFixed(2)}MB`
    }
  }
  return { valid: true }
}

export async function sendMessage(
  request: SendMessageRequest
): Promise<SendMessageResponse> {
  // If file is present, use FormData
  if (request.file) {
    const formData = new FormData()
    formData.append('chat_id', request.chat_id)
    formData.append('content', request.content || '')
    
    if (request.behavioral_signals) {
      formData.append('behavioral_signals', JSON.stringify(request.behavioral_signals))
    }
    
    formData.append('file', request.file)
    
    const { data } = await apiClient.post<SendMessageResponse>(
      '/messages/send',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return data
  } else {
    // Regular JSON request
    const { data } = await apiClient.post<SendMessageResponse>(
      '/messages/send',
      request
    )
    return data
  }
}

export async function markChatAsRead(chatId: string): Promise<void> {
  await apiClient.post(`/chats/${chatId}/mark-read`)
}

export async function markMessageAsRead(messageId: string): Promise<void> {
  await apiClient.post(`/messages/${messageId}/mark-read`)
}

