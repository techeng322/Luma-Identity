'use client'

import { useEffect, useState } from 'react'
import { useChatStore } from '@/store/chat-store'
import { getChats } from '@/lib/api/chats'
import { ChatItem } from './ChatItem'
import { LoadingSpinner } from '@/shared/UI'
import { useParams } from 'next/navigation'

export function ChatList() {
  const { chats, setChats } = useChatStore()
  const [loading, setLoading] = useState(true)
  const params = useParams()
  const activeChatId = params?.id as string | undefined

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const data = await getChats()
        setChats(data)
      } catch (error) {
        console.error('Failed to fetch chats:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchChats()
  }, [setChats])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      {chats.length === 0 ? (
        <div className="p-8 text-center text-neutral-400">
          No chats yet. Start a conversation!
        </div>
      ) : (
        <div>
          {chats.map((chat) => (
            <ChatItem
              key={chat.id}
              chat={chat}
              isActive={chat.id === activeChatId}
            />
          ))}
        </div>
      )}
    </div>
  )
}

