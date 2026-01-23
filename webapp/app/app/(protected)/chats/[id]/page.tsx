'use client'

import { useState } from 'react'
import { ChatList } from '@/components/chat/ChatList'
import { ChatWindow } from '@/components/chat/ChatWindow'
import { NewChatModal } from '@/components/chat/NewChatModal'
import { Button } from '@/shared/UI'

export default function ChatPage({ params }: { params: { id: string } }) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div className="h-full flex overflow-hidden">
        <div className="w-80 border-r border-gray-200 flex flex-col h-full bg-gray-50">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between flex-shrink-0 bg-white">
            <h2 className="text-lg font-semibold gradient-text">Chats</h2>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="text-xs"
            >
              + New
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatList />
          </div>
        </div>
        <div className="flex-1 h-full overflow-hidden">
          <ChatWindow chatId={params.id} />
        </div>
      </div>
      <NewChatModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}

