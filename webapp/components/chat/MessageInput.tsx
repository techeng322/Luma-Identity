'use client'

import { useState, FormEvent, useEffect, useRef } from 'react'
import { sendMessage } from '@/lib/api/messages'
import { useMessageStore } from '@/store/message-store'
import { useAuthStore } from '@/store/auth-store'
import { useTwinDraft } from '@/hooks/useTwinDraft'
import { MultipleDraftSuggestions } from './DraftSuggestion'
import { MessageInputForm } from './MessageInputForm'
import type { Message } from '@/types'

interface MessageInputProps {
  chatId: string
}

export function MessageInput({ chatId }: MessageInputProps) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const { addMessage, getMessages } = useMessageStore()
  const { draft, drafts, loading: generatingDraft, requestDraft, clearDraft } = useTwinDraft()
  
  // Track behavioral signals
  const originalDraftTextRef = useRef<string | null>(null)
  const draftInsertedRef = useRef(false)
  const draftRejectedRef = useRef(false)
  const lastIncomingMessageTimeRef = useRef<number | null>(null)
  const typingStartTimeRef = useRef<number | null>(null)

  // Track last incoming message time
  const { user } = useAuthStore()
  
  useEffect(() => {
    const messages = getMessages(chatId)
    // Find last message that was NOT sent by current user (incoming message)
    const lastIncoming = messages
      .filter(m => m.sender_id !== user?.id)
      .slice(-1)[0]
    
    if (lastIncoming) {
      lastIncomingMessageTimeRef.current = new Date(lastIncoming.created_at).getTime()
    }
  }, [chatId, getMessages, user?.id])

  // Track when user starts typing
  useEffect(() => {
    if (content.trim() && !typingStartTimeRef.current) {
      typingStartTimeRef.current = Date.now()
    } else if (!content.trim()) {
      typingStartTimeRef.current = null
    }
  }, [content])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (content.trim() && drafts.length === 0) {
        requestDraft({ chat_id: chatId, recent_messages_count: 5, draft_count: 3 })
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [content, chatId, requestDraft, drafts])

  // Reset draft tracking when drafts change (but preserve rejection state)
  useEffect(() => {
    if (drafts.length > 0) {
      // Use first draft for tracking
      originalDraftTextRef.current = drafts[0].draft_text
      draftInsertedRef.current = false
      // Don't reset draftRejectedRef here - it should persist until message is sent
    }
  }, [drafts])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!content.trim() || sending) return

    // Calculate behavioral signals
    const characterCount = content.length
    const tokenEstimate = Math.ceil(characterCount / 4) // Rough estimate: 1 token ≈ 4 chars
    
    // Check if any draft was used
    const draftUsed = draftInsertedRef.current && drafts.some(d => content === d.draft_text)
    const draftModified = draftInsertedRef.current && content !== originalDraftTextRef.current
    const editUsed = draftInsertedRef.current && content !== originalDraftTextRef.current
    
    // Calculate silence gap (time between last incoming message and when user started typing)
    let silenceGapMs: number | undefined
    let responseTimeMs: number | undefined
    const now = Date.now()
    
    if (lastIncomingMessageTimeRef.current) {
      if (typingStartTimeRef.current) {
        silenceGapMs = typingStartTimeRef.current - lastIncomingMessageTimeRef.current
        // Response time is from last message to when message is sent
        responseTimeMs = now - lastIncomingMessageTimeRef.current
      } else {
        // If no typing start time, calculate from last message to now
        responseTimeMs = now - lastIncomingMessageTimeRef.current
      }
    }

    const behavioralSignals = {
      character_count: characterCount,
      token_estimate: tokenEstimate,
      edit_used: editUsed,
      draft_used: draftUsed,
      draft_modified: draftModified,
      draft_rejected: draftRejectedRef.current,
      silence_gap_ms: silenceGapMs,
      response_time_ms: responseTimeMs,
    }

    setSending(true)
    clearDraft()
    
    // Reset tracking
    originalDraftTextRef.current = null
    draftInsertedRef.current = false
    draftRejectedRef.current = false
    typingStartTimeRef.current = null
    
    try {
      const response = await sendMessage({ 
        chat_id: chatId, 
        content,
        file: selectedFile || undefined,
        behavioral_signals: behavioralSignals
      })
      addMessage(chatId, response.message)
      setContent('')
      setSelectedFile(null)
      
      // Update last message time for next response time calculation
      lastIncomingMessageTimeRef.current = Date.now()
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setSending(false)
    }
  }

  const handleSelectDraft = (selectedDraft: typeof drafts[0]) => {
    setContent(selectedDraft.draft_text)
    draftInsertedRef.current = true
    originalDraftTextRef.current = selectedDraft.draft_text
    // Don't clear drafts yet - wait to see if user edits it
  }

  const handleReject = () => {
    draftRejectedRef.current = true
    clearDraft()
    originalDraftTextRef.current = null
    draftInsertedRef.current = false
  }

  return (
    <div className="border-t border-neutral-800/50 bg-neutral-900/30">
      {generatingDraft && drafts.length === 0 && content.trim() && (
        <div className="p-4">
          <div className="flex items-center gap-3 text-cyan-400">
            <svg
              className="animate-spin h-5 w-5"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="text-sm font-medium">Luma is thinking...</span>
          </div>
        </div>
      )}
      {drafts.length > 0 && (
        <MultipleDraftSuggestions
          drafts={drafts}
          onSelect={handleSelectDraft}
          onReject={handleReject}
        />
      )}
      <MessageInputForm
        content={content}
        sending={sending}
        onContentChange={setContent}
        onSubmit={handleSubmit}
        onFileSelect={setSelectedFile}
        selectedFile={selectedFile}
      />
    </div>
  )
}

