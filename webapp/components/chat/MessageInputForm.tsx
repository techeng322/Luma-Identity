'use client'

import { FormEvent } from 'react'
import { Button } from '@/shared/UI'

interface MessageInputFormProps {
  content: string
  sending: boolean
  onContentChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
}

export function MessageInputForm({
  content,
  sending,
  onContentChange,
  onSubmit,
}: MessageInputFormProps) {
  return (
    <form onSubmit={onSubmit} className="p-4">
      <div className="flex gap-3">
        <input
          type="text"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 bg-neutral-900/50 border border-neutral-800/50 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all hover:border-neutral-700"
        />
        <Button type="submit" disabled={sending || !content.trim()} size="lg">
          {sending ? 'Sending...' : 'Send'}
        </Button>
      </div>
    </form>
  )
}

