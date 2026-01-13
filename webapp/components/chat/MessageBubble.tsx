'use client'

import { formatMessageTime } from '@/lib/utils/formatting'
import { useAuthStore } from '@/store/auth-store'
import type { Message } from '@/types'
import clsx from 'clsx'
import { API_URL } from '@/lib/constants'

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

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const getFileUrl = () => {
    if (!message.file_url) return null
    // If file_url already starts with http, use it as is
    if (message.file_url.startsWith('http')) {
      return message.file_url
    }
    // Construct the full URL from the relative path
    // file_url format: user_id/chat_id/filename
    const cleanPath = message.file_url.replace(/^\/+/, '')
    return `${API_URL}/api/messages/file/${cleanPath}`
  }

  const isImage = message.file_type === 'image' || 
    (message.file_name && /\.(jpg|jpeg|png|gif|webp)$/i.test(message.file_name))

  const fileUrl = getFileUrl()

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
        {message.file_url && fileUrl && (
          <div className="mb-2">
            {isImage ? (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg overflow-hidden"
              >
                <img
                  src={fileUrl}
                  alt={message.file_name || 'Attachment'}
                  className="max-w-full h-auto rounded-lg"
                  style={{ maxHeight: '300px' }}
                />
              </a>
            ) : (
              <a
                href={fileUrl}
                download={message.file_name}
                target="_blank"
                rel="noopener noreferrer"
                className={clsx(
                  'flex items-center gap-3 p-3 rounded-lg border-2 border-dashed transition-all hover:opacity-80',
                  isOwn
                    ? 'bg-white/10 border-white/30'
                    : 'bg-neutral-800/50 border-neutral-700/50'
                )}
              >
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{message.file_name}</p>
                  {message.file_size && (
                    <p className="text-xs opacity-75">{formatFileSize(message.file_size)}</p>
                  )}
                </div>
                <div className="flex-shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
              </a>
            )}
          </div>
        )}
        {message.content && (
          <p className="text-sm">{message.content}</p>
        )}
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

