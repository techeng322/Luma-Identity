'use client'

import { formatMessageTime } from '@/lib/utils/formatting'
import { useAuthStore } from '@/store/auth-store'
import type { Message } from '@/types'
import clsx from 'clsx'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { user } = useAuthStore()
  const isOwn = message.sender_id === user?.id

  const getStatusIcon = () => {
    if (!isOwn) return null
    
    if (message.status === 'read' || message.is_read) {
      // Double checkmark in blue for read
      return (
        <svg className="w-4 h-4 inline-block ml-1 text-cyan-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 13l4 4L23 7" />
        </svg>
      )
    } else if (message.status === 'delivered') {
      // Double checkmark in gray for delivered but not read
      return (
        <svg className="w-4 h-4 inline-block ml-1 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 13l4 4L23 7" />
        </svg>
      )
    } else {
      // Single checkmark for sent
      return (
        <svg className="w-3 h-3 inline-block ml-1 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      )
    }
  }

  return (
    <div
      className={clsx(
        'flex mb-4',
        isOwn ? 'justify-end' : 'justify-start'
      )}
    >
      <div
        className={clsx(
          'max-w-xs lg:max-w-md px-4 py-3 rounded-xl shadow-lg',
          isOwn
            ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
            : 'bg-neutral-900/80 border border-neutral-800/50 text-neutral-100'
        )}
      >
        <p className="text-sm">{message.content}</p>
        <div
          className={clsx(
            'text-xs mt-1 flex items-center justify-end',
            isOwn ? 'text-cyan-100' : 'text-neutral-400'
          )}
        >
          <span>{formatMessageTime(message.created_at)}</span>
          {getStatusIcon()}
        </div>
      </div>
    </div>
  )
}

