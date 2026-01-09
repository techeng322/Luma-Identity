'use client'

import { useState, useEffect, useRef } from 'react'
import { Button, InputField } from '@/shared/UI'
import { createChat, getChats } from '@/lib/api/chats'
import { searchUsers, type SearchUserResult } from '@/lib/api/users'
import { useChatStore } from '@/store/chat-store'
import { useRouter } from 'next/navigation'

interface NewChatModalProps {
  isOpen: boolean
  onClose: () => void
}

export function NewChatModal({ isOpen, onClose }: NewChatModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<SearchUserResult[]>([])
  const [selectedUser, setSelectedUser] = useState<SearchUserResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const { setChats, setActiveChat } = useChatStore()
  const router = useRouter()
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('')
      setSearchResults([])
      setSelectedUser(null)
      setError(null)
    }
  }, [isOpen])

  // Debounced search
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    if (searchQuery.trim().length < 2) {
      setSearchResults([])
      return
    }

    setSearching(true)
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchUsers(searchQuery)
        setSearchResults(results)
      } catch (err) {
        console.error('Search error:', err)
        setSearchResults([])
      } finally {
        setSearching(false)
      }
    }, 300)

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery])

  const handleUserSelect = (user: SearchUserResult) => {
    setSelectedUser(user)
    setSearchQuery('')
    setSearchResults([])
  }

  const handleStartChat = async () => {
    if (!selectedUser) return

    setError(null)
    setLoading(true)

    try {
      const chat = await createChat(undefined, selectedUser.id)
      // Refresh the chat list to get complete data
      const updatedChats = await getChats()
      setChats(updatedChats)
      setActiveChat(chat.id)
      setSelectedUser(null)
      onClose()
      router.push(`/app/chats/${chat.id}`)
    } catch (err: any) {
      setError(
        err.response?.data?.error || 'Failed to create chat. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="card p-6 w-full max-w-md max-h-[80vh] flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold gradient-text">Start New Chat</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-neutral-400 hover:text-white transition-colors p-1 rounded hover:bg-neutral-700"
            aria-label="Close modal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        
        {!selectedUser ? (
          <div className="space-y-4 flex-1 flex flex-col">
            <div className="relative">
              <InputField
                type="text"
                label="Search Users"
                placeholder="Search by name, email, or phone number"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              {searching && (
                <div className="absolute right-3 top-10 text-neutral-400 text-sm">
                  Searching...
                </div>
              )}
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <div className="flex-1 overflow-y-auto min-h-0">
              {searchResults.length > 0 ? (
                <div className="space-y-2">
                  {searchResults.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => handleUserSelect(user)}
                      className="w-full text-left p-4 rounded-lg bg-neutral-900/50 border border-neutral-800/50 hover:border-cyan-500/30 hover:bg-neutral-900/70 transition-all"
                    >
                      <div className="font-medium text-white">{user.display_name}</div>
                      <div className="text-sm text-neutral-400">{user.email}</div>
                      {user.phone_number && (
                        <div className="text-sm text-neutral-400">{user.phone_number}</div>
                      )}
                    </button>
                  ))}
                </div>
              ) : searchQuery.trim().length >= 2 && !searching ? (
                <p className="text-neutral-400 text-sm text-center py-4">
                  No users found
                </p>
              ) : searchQuery.trim().length < 2 ? (
                <p className="text-neutral-400 text-sm text-center py-4">
                  Type at least 2 characters to search
                </p>
              ) : null}
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t border-neutral-700">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={loading}
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-neutral-900/50 border border-neutral-800/50 rounded-lg">
              <div className="font-medium text-cyan-400 mb-2 text-sm">Selected User:</div>
              <div className="text-white font-medium">{selectedUser.display_name}</div>
              <div className="text-sm text-neutral-400">{selectedUser.email}</div>
              {selectedUser.phone_number && (
                <div className="text-sm text-neutral-400">{selectedUser.phone_number}</div>
              )}
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSelectedUser(null)}
                disabled={loading}
              >
                Change
              </Button>
              <Button
                type="button"
                onClick={handleStartChat}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Start Chat'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

