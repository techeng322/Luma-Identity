'use client'

import type { TwinDraft } from '@/types'

interface DraftPreviewProps {
  drafts: Array<TwinDraft & { created_at?: string }>
}

export function DraftPreview({ drafts }: DraftPreviewProps) {
  if (drafts.length === 0) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold gradient-text">Recent Drafts</h3>
        </div>
        <p className="text-neutral-400 text-sm">
          Draft previews will appear here as they are generated.
        </p>
      </div>
    )
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Recent'
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold gradient-text">Recent Drafts</h3>
        </div>
        <span className="text-xs font-semibold text-cyan-400 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
          {drafts.length} {drafts.length === 1 ? 'draft' : 'drafts'}
        </span>
      </div>
      <div className="space-y-3">
        {drafts.slice(0, 5).map((draft, index) => {
          const confidencePercent = Math.round(draft.confidence * 100)
          const confidenceColor = 
            confidencePercent >= 70 ? 'text-green-400' :
            confidencePercent >= 50 ? 'text-cyan-400' :
            'text-yellow-400'
          
          return (
            <div
              key={index}
              className="p-4 bg-neutral-900/50 rounded-lg border border-neutral-800/50 hover:border-cyan-500/30 hover:bg-neutral-900/70 transition-all card-hover"
            >
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs text-neutral-400">
                  {formatDate(draft.created_at)}
                </span>
                <div className="flex items-center gap-2">
                  <div className={`text-xs font-semibold ${confidenceColor}`}>
                    {confidencePercent}%
                  </div>
                  <div className={`w-2 h-2 rounded-full ${
                    confidencePercent >= 70 ? 'bg-green-400' :
                    confidencePercent >= 50 ? 'bg-cyan-400' :
                    'bg-yellow-400'
                  }`} />
                </div>
              </div>
              <p className="text-sm text-neutral-200 mb-2 line-clamp-2">{draft.draft_text}</p>
              {draft.reasoning && (
                <p className="text-xs text-neutral-500 italic border-l-2 border-cyan-500/30 pl-2">
                  {draft.reasoning}
                </p>
              )}
              {draft.style_tags && draft.style_tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {draft.style_tags.slice(0, 3).map((tag, tagIndex) => (
                    <span
                      key={tagIndex}
                      className="text-xs px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

