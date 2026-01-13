export interface Message {
  id: string
  chat_id: string
  sender_id: string
  content: string
  created_at: string
  status: MessageStatus
  is_read?: boolean
  file_url?: string
  file_name?: string
  file_type?: string
  file_size?: number
}

export type MessageStatus = 'sent' | 'delivered' | 'read'

export interface SendMessageRequest {
  chat_id: string
  content: string
  file?: File
  behavioral_signals?: {
    character_count?: number
    token_estimate?: number
    edit_used?: boolean
    draft_used?: boolean
    draft_modified?: boolean
    draft_rejected?: boolean
    silence_gap_ms?: number
    response_time_ms?: number
  }
}

export interface SendMessageResponse {
  message: Message
}

