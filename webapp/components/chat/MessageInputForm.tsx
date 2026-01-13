'use client'

import { FormEvent, useRef, useState } from 'react'
import { Button } from '@/shared/UI'
import { validateFileSize } from '@/lib/api/messages'

interface MessageInputFormProps {
  content: string
  sending: boolean
  onContentChange: (value: string) => void
  onSubmit: (e: FormEvent) => void
  onFileSelect?: (file: File | null) => void
  selectedFile?: File | null
}

export function MessageInputForm({
  content,
  sending,
  onContentChange,
  onSubmit,
  onFileSelect,
  selectedFile,
}: MessageInputFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFileError(null)

    if (file) {
      const validation = validateFileSize(file)
      if (!validation.valid) {
        setFileError(validation.error || 'File size exceeds limit')
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
        onFileSelect?.(null)
        return
      }
    }

    onFileSelect?.(file)
  }

  const handleRemoveFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    onFileSelect?.(null)
    setFileError(null)
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  }

  const canSubmit = content.trim() || selectedFile

  return (
    <form onSubmit={onSubmit} className="p-4">
      {selectedFile && (
        <div className="mb-3 p-3 bg-neutral-800/50 border border-neutral-700/50 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate">{selectedFile.name}</p>
              <p className="text-xs text-neutral-400">{formatFileSize(selectedFile.size)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemoveFile}
            className="flex-shrink-0 ml-3 text-neutral-400 hover:text-red-400 transition-colors"
            aria-label="Remove file"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
      {fileError && (
        <div className="mb-3 p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
          <p className="text-sm text-red-400">{fileError}</p>
        </div>
      )}
      <div className="flex gap-3">
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileChange}
          className="hidden"
          id="file-input"
          accept="image/*,application/pdf,.doc,.docx,.txt,.rtf,video/*,audio/*,.zip,.rar,.7z,.csv,.xls,.xlsx,.ppt,.pptx"
        />
        <label
          htmlFor="file-input"
          className="flex-shrink-0 px-4 py-3 bg-neutral-800/50 border border-neutral-700/50 rounded-lg text-neutral-300 hover:bg-neutral-700/50 hover:border-neutral-600/50 transition-all cursor-pointer flex items-center justify-center"
          title="Attach file (max 3MB)"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </label>
        <input
          type="text"
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 px-4 py-3 bg-neutral-900/50 border border-neutral-800/50 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all hover:border-neutral-700"
        />
        <Button type="submit" disabled={sending || !canSubmit} size="lg">
          {sending ? 'Sending...' : 'Send'}
        </Button>
      </div>
    </form>
  )
}

