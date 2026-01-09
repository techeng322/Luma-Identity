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
        <div className="w-80 border-r border-neutral-700 flex flex-col h-full">
          <div className="p-4 border-b border-neutral-700 flex items-center justify-between flex-shrink-0">
            <h2 className="text-lg font-semibold">Chats</h2>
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

