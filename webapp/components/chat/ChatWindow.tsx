'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useMessageStore } from '@/store/message-store'
import { useChatStore } from '@/store/chat-store'
import { getChatMessages } from '@/lib/api/chats'
import { markChatAsRead } from '@/lib/api/messages'
import { MessageBubble } from './MessageBubble'
import { MessageInput } from './MessageInput'
import { LoadingSpinner, Avatar } from '@/shared/UI'

interface ChatWindowProps {
  chatId: string
}

export function ChatWindow({ chatId }: ChatWindowProps) {
  const { messages, setMessages, getMessages } = useMessageStore()
  const { chats, updateChat, setActiveChat } = useChatStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const markingAsReadRef = useRef(false) // Prevent duplicate API calls
  const chatMessages = getMessages(chatId)
  
  // Get current chat info for the header
  const currentChat = chats.find(c => c.id === chatId)
  const participantName = currentChat?.other_participant?.display_name || 'Chat'

  // Function to mark messages as read (with safeguards against duplicate calls)
  const markAsReadIfNeeded = useCallback(async () => {
    // Don't call if already in progress
    if (markingAsReadRef.current) {
      console.log('[ChatWindow] Mark already in progress, skipping')
      return
    }
    
    // Don't call if tab not visible or window not focused
    if (document.visibilityState !== 'visible' || !document.hasFocus()) {
      console.log('[ChatWindow] Tab not visible or window not focused, skipping mark')
      return
    }
    
    const chat = chats.find(c => c.id === chatId)
    const hasUnread = (chat?.unread_count ?? 0) > 0
    
    // Only call API if there are actually unread messages
    if (!hasUnread) {
      console.log('[ChatWindow] No unread messages, skipping')
      return
    }
    
    markingAsReadRef.current = true
    console.log('[ChatWindow] Marking chat as read, unread count:', chat?.unread_count)
    
    try {
      await markChatAsRead(chatId)
      updateChat(chatId, { unread_count: 0 })
      console.log('[ChatWindow] Successfully marked as read')
    } catch (error) {
      console.error('[ChatWindow] Failed to mark chat as read:', error)
    } finally {
      // Reset flag after 2 seconds
      setTimeout(() => {
        markingAsReadRef.current = false
      }, 2000)
    }
  }, [chatId, chats, updateChat])

  useEffect(() => {
    console.log('[ChatWindow] Mounting for chat:', chatId)
    
    // Set this chat as active
    setActiveChat(chatId)
    
    const fetchMessages = async () => {
      try {
        const data = await getChatMessages(chatId)
        setMessages(chatId, data)
        
        // Mark as read on initial load (only if visible and focused)
        console.log('[ChatWindow] Initial load, visibility:', document.visibilityState, 'focused:', document.hasFocus())
        if (document.visibilityState === 'visible' && document.hasFocus()) {
          await markAsReadIfNeeded()
        }
      } catch (error) {
        console.error('[ChatWindow] Failed to fetch messages:', error)
      }
    }
    fetchMessages()
    
    // Handle visibility change
    const handleVisibilityChange = () => {
      console.log('[ChatWindow] Visibility changed:', document.visibilityState)
      if (document.visibilityState === 'visible') {
        markAsReadIfNeeded()
      }
    }
    
    // Handle window focus
    const handleFocus = () => {
      console.log('[ChatWindow] Window focused')
      markAsReadIfNeeded()
    }
    
    // Add listeners
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)
    
    // Cleanup
    return () => {
      console.log('[ChatWindow] Unmounting for chat:', chatId)
      setActiveChat(null)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [chatId, setMessages, setActiveChat, markAsReadIfNeeded])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white backdrop-blur-sm flex-shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <Avatar
            src={currentChat?.other_participant?.avatar || undefined}
            name={participantName}
            size={40}
            className="flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
        <h2 className="text-lg font-semibold gradient-text">{participantName}</h2>
        {currentChat?.other_participant?.email && (
              <p className="text-sm text-gray-500 mt-0.5">{currentChat.other_participant.email}</p>
        )}
          </div>
        </div>
      </div>
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 min-h-0 bg-gray-50">
        {chatMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center space-y-2">
              <p className="text-lg">No messages yet</p>
              <p className="text-sm">Start the conversation!</p>
            </div>
          </div>
        ) : (
          <>
            {chatMessages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>
      
      {/* Message Input */}
      <div className="flex-shrink-0">
        <MessageInput chatId={chatId} />
      </div>
    </div>
  )
}

