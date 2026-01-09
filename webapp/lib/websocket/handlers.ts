import { useMessageStore } from '@/store/message-store'
import { useChatStore } from '@/store/chat-store'
import { useAuthStore } from '@/store/auth-store'
import { markChatAsRead } from '@/lib/api/messages'
import type { Message } from '@/types'

export function handleWebSocketMessage(data: any) {
  const currentUser = useAuthStore.getState().user
  const chatStore = useChatStore.getState()
  
  // Debug logging
  console.log('[WebSocket]', data.type, data)
  
  switch (data.type) {
    case 'message.sent':
    case 'message.received':
      if (data.message) {
        useMessageStore.getState().addMessage(
          data.message.chat_id,
          data.message as Message
        )
        
        const chat = chatStore.chats.find(c => c.id === data.message.chat_id)
        const isOwnMessage = data.message.sender_id === currentUser?.id
        const isActiveChatOpen = chatStore.activeChatId === data.message.chat_id
        const currentUnread = chat?.unread_count || 0
        
        // Check if user is actually viewing (tab visible AND window focused)
        const isTabVisible = typeof document !== 'undefined' && document.visibilityState === 'visible'
        const isWindowFocused = typeof document !== 'undefined' && document.hasFocus()
        const isActuallyViewing = isActiveChatOpen && isTabVisible && isWindowFocused
        
        console.log('[WebSocket] Incoming message:', {
          chatId: data.message.chat_id,
          isOwnMessage,
          isActiveChatOpen,
          isTabVisible,
          isWindowFocused,
          isActuallyViewing
        })
        
        // Update last message
        const lastMessageData = {
          id: data.message.id,
          content: data.message.content,
          created_at: data.message.created_at,
          sender_id: data.message.sender_id,
        }
        
        // Calculate new unread count
        let newUnreadCount = currentUnread
        if (!isOwnMessage && !isActuallyViewing) {
          // Only increment if not viewing
          newUnreadCount = currentUnread + 1
          console.log('[WebSocket] Incrementing unread:', currentUnread, '->', newUnreadCount)
        } else if (!isOwnMessage && isActuallyViewing) {
          // If viewing, don't increment (backend will mark as read)
          console.log('[WebSocket] User is viewing, NOT incrementing unread')
        }
        
        chatStore.updateChat(data.message.chat_id, {
          last_message: lastMessageData,
          unread_count: newUnreadCount,
        })
      }
      break
    case 'message.read':
      // Update message status when it's been read by recipient
      if (data.message_id && data.chat_id) {
        useMessageStore.getState().updateMessageStatus(
          data.chat_id,
          data.message_id,
          'read'
        )
      }
      break
    case 'chat.read':
      // Mark all messages in chat as read
      if (data.chat_id && data.user_id && data.last_read_message_id) {
        // Update unread count
        chatStore.updateChat(data.chat_id, { unread_count: 0 })
        
        // If the user who read the messages is NOT the current user,
        // then the current user's sent messages should be marked as read
        if (data.user_id !== currentUser?.id) {
          const messageStore = useMessageStore.getState()
          const chatMessages = messageStore.getMessages(data.chat_id)
          
          // Find the last read message
          const lastReadMsg = chatMessages.find(m => m.id === data.last_read_message_id)
          if (!lastReadMsg) {
            // If we can't find the message, mark all as read (safe fallback)
            chatMessages.forEach(msg => {
              if (msg.sender_id === currentUser?.id) {
                messageStore.updateMessageStatus(data.chat_id, msg.id, 'read')
              }
            })
          } else {
            // Mark all messages sent by current user up to and including last_read_message
            chatMessages.forEach(msg => {
              if (msg.sender_id === currentUser?.id && 
                  new Date(msg.created_at) <= new Date(lastReadMsg.created_at)) {
                messageStore.updateMessageStatus(data.chat_id, msg.id, 'read')
              }
            })
          }
        }
      }
      break
    case 'chat.updated':
      if (data.chat) {
        chatStore.updateChat(data.chat.id, data.chat)
      }
      break
  }
}

