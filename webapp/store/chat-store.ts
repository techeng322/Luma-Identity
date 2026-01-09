import { create } from 'zustand'
import type { Chat } from '@/types'

interface ChatStore {
  chats: Chat[]
  activeChatId: string | null
  setChats: (chats: Chat[]) => void
  addChat: (chat: Chat) => void
  setActiveChat: (id: string | null) => void
  updateChat: (id: string, updates: Partial<Chat>) => void
}

export const useChatStore = create<ChatStore>((set) => ({
  chats: [],
  activeChatId: null,
  setChats: (chats) => set({ chats }),
  addChat: (chat) =>
    set((state) => ({ chats: [...state.chats, chat] })),
  setActiveChat: (id) => set({ activeChatId: id }),
  updateChat: (id, updates) =>
    set((state) => ({
      chats: state.chats.map((chat) =>
        chat.id === id ? { ...chat, ...updates } : chat
      ),
    })),
}))

