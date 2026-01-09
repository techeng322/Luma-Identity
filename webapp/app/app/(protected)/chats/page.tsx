'use client'

import { useState } from 'react'
import { ChatList } from '@/components/chat/ChatList'
import { NewChatModal } from '@/components/chat/NewChatModal'
import { Button } from '@/shared/UI'

export default function ChatsPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <div className="h-full flex overflow-hidden">
        <div className="w-80 border-r border-neutral-800/50 flex flex-col h-full bg-neutral-900/30">
          <div className="p-4 border-b border-neutral-800/50 flex items-center justify-between flex-shrink-0 bg-neutral-900/50">
            <h2 className="text-lg font-semibold gradient-text">Chats</h2>
            <Button
              size="sm"
              onClick={() => setIsModalOpen(true)}
              variant="primary"
            >
              + New
            </Button>
          </div>
          <div className="flex-1 overflow-hidden">
            <ChatList />
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center text-neutral-500">
          <div className="text-center space-y-2">
            <p className="text-lg">Select a chat to start messaging</p>
            <p className="text-sm">Your conversations will appear here</p>
          </div>
        </div>
      </div>
      <NewChatModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  )
}

