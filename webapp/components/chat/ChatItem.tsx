'use client'

import Link from 'next/link'
import { formatChatTime } from '@/lib/utils/formatting'
import { Avatar } from '@/shared/UI'
import type { Chat } from '@/types'
import clsx from 'clsx'

interface ChatItemProps {
  chat: Chat
  isActive: boolean
}

export function ChatItem({ chat, isActive }: ChatItemProps) {
  const hasUnread = (chat.unread_count ?? 0) > 0
  const displayName = chat.other_participant?.display_name || `Chat ${chat.id.slice(0, 8)}`

  return (
    <Link
      href={`/app/chats/${chat.id}`}
      className={clsx(
        'block p-4 border-b border-gray-200 hover:bg-gray-50 transition-all duration-200 relative',
        isActive && 'bg-gradient-to-r from-blue-50 to-cyan-50 border-l-2 border-l-blue-500',
        hasUnread && !isActive && 'bg-blue-50/50'
      )}
    >
      <div className="flex items-center gap-3 mb-1">
        <Avatar
          src={chat.other_participant?.avatar || undefined}
          name={displayName}
          size={40}
          className="flex-shrink-0"
        />
        <div className="flex items-center justify-between flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className={clsx(
              'font-medium truncate',
              isActive ? 'text-blue-600' : hasUnread ? 'text-gray-900' : 'text-gray-700'
            )}>
              {displayName}
            </span>
            {hasUnread && chat.unread_count && (
              <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white flex-shrink-0">
                {chat.unread_count > 99 ? '99+' : chat.unread_count}
              </span>
            )}
          </div>
          {chat.last_message && (
            <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
              {formatChatTime(chat.last_message.created_at)}
            </span>
          )}
        </div>
      </div>
      {chat.last_message && (
        <p className={clsx(
          'text-sm truncate',
          isActive ? 'text-gray-600' : hasUnread ? 'text-gray-900 font-medium' : 'text-gray-500'
        )}>
          {chat.last_message.content}
        </p>
      )}
    </Link>
  )
}

