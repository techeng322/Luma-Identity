export interface Chat {
  id: string
  created_at: string
  updated_at: string
  last_message?: MessagePreview
  unread_count?: number
  other_participant?: {
    id: string
    display_name: string
    email?: string
    avatar?: string
  }
}

export interface MessagePreview {
  id: string
  content: string
  created_at: string
  sender_id: string
}

export interface ChatParticipant {
  id: string
  chat_id: string
  user_id: string
  user: {
    id: string
    display_name: string
    avatar?: string
  }
}

