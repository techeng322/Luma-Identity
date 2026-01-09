import { create } from 'zustand'
import type { Message, MessageStatus } from '@/types'

interface MessageStore {
  messages: Record<string, Message[]>
  addMessage: (chatId: string, message: Message) => void
  setMessages: (chatId: string, messages: Message[]) => void
  getMessages: (chatId: string) => Message[]
  updateMessageStatus: (chatId: string, messageId: string, status: MessageStatus) => void
}

export const useMessageStore = create<MessageStore>((set, get) => ({
  messages: {},
  addMessage: (chatId, message) =>
    set((state) => {
      const existingMessages = state.messages[chatId] || []
      // Check if message already exists to prevent duplicates
      const messageExists = existingMessages.some(m => m.id === message.id)
      if (messageExists) {
        return state
      }
      return {
        messages: {
          ...state.messages,
          [chatId]: [...existingMessages, message],
        },
      }
    }),
  setMessages: (chatId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [chatId]: messages },
    })),
  getMessages: (chatId) => get().messages[chatId] || [],
  updateMessageStatus: (chatId, messageId, status) =>
    set((state) => {
      const chatMessages = state.messages[chatId] || []
      return {
        messages: {
          ...state.messages,
          [chatId]: chatMessages.map(msg =>
            msg.id === messageId 
              ? { ...msg, status, is_read: status === 'read' }
              : msg
          ),
        },
      }
    }),
}))

