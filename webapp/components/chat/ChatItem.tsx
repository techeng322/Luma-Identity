'use client'

import Link from 'next/link'
import { formatChatTime } from '@/lib/utils/formatting'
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
        'block p-4 border-b border-neutral-800/50 hover:bg-neutral-900/50 transition-all duration-200 relative',
        isActive && 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-l-2 border-l-cyan-500',
        hasUnread && !isActive && 'bg-neutral-900/30'
      )}
    >
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className={clsx(
            'font-medium truncate',
            isActive ? 'text-cyan-400' : hasUnread ? 'text-white' : 'text-neutral-300'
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
          <span className="text-xs text-neutral-500 flex-shrink-0 ml-2">
            {formatChatTime(chat.last_message.created_at)}
          </span>
        )}
      </div>
      {chat.last_message && (
        <p className={clsx(
          'text-sm truncate',
          isActive ? 'text-neutral-300' : hasUnread ? 'text-white font-medium' : 'text-neutral-400'
        )}>
          {chat.last_message.content}
        </p>
      )}
    </Link>
  )
}

