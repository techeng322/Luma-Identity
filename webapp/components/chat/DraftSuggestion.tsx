'use client'

import { Button } from '@/shared/UI'
import type { TwinDraft } from '@/types'

interface DraftSuggestionProps {
  draft: TwinDraft
  onInsert: () => void
  onEdit: () => void
  onReject: () => void
}

export function DraftSuggestion({
  draft,
  onInsert,
  onEdit,
  onReject,
}: DraftSuggestionProps) {
  const confidencePercent = Math.round(draft.confidence * 100)

  return (
    <div className="p-4 card border-cyan-500/30 mb-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold gradient-text">
          Draft Suggestion
        </span>
        <span className="text-xs text-cyan-400 bg-cyan-500/10 px-2 py-1 rounded-full">
          {confidencePercent}% confidence
        </span>
      </div>
      <p className="text-sm text-neutral-200 mb-2">{draft.draft_text}</p>
      {draft.reasoning && (
        <p className="text-xs text-neutral-500 mb-3 italic border-l-2 border-cyan-500/30 pl-2">{draft.reasoning}</p>
      )}
      <div className="flex gap-2">
        <Button size="sm" variant="primary" onClick={onInsert}>
          Insert
        </Button>
        <Button size="sm" variant="secondary" onClick={onEdit}>
          Edit
        </Button>
        <Button size="sm" variant="ghost" onClick={onReject}>
          Reject
        </Button>
      </div>
    </div>
  )
}

interface MultipleDraftSuggestionsProps {
  drafts: TwinDraft[]
  onSelect: (draft: TwinDraft) => void
  onReject: () => void
}

export function MultipleDraftSuggestions({
  drafts,
  onSelect,
  onReject,
}: MultipleDraftSuggestionsProps) {
  if (drafts.length === 0) return null

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold gradient-text">
          Draft Suggestions ({drafts.length})
        </span>
        <Button size="sm" variant="ghost" onClick={onReject} className="text-xs">
          Dismiss All
        </Button>
      </div>
      
      <div className="space-y-2">
        {drafts.map((draft, index) => {
          const confidencePercent = Math.round(draft.confidence * 100)
          
          return (
            <div
              key={index}
              className="p-4 card border-cyan-500/20 hover:border-cyan-500/40 card-hover"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <p className="text-sm text-neutral-200 mb-1">{draft.draft_text}</p>
                  {draft.reasoning && (
                    <p className="text-xs text-neutral-500 italic">{draft.reasoning}</p>
                  )}
                </div>
                <span className="text-xs text-neutral-400 ml-2">
                  {confidencePercent}%
                </span>
              </div>
              <div className="flex gap-2 mt-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => onSelect(draft)}
                  className="flex-1"
                >
                  Use This
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onSelect(draft)}
                  className="flex-1"
                >
                  Edit
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
