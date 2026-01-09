import { useState } from 'react'
import { generateDraft } from '@/lib/api/twin'
import type { TwinDraft, GenerateDraftRequest } from '@/types'

export function useTwinDraft() {
  const [drafts, setDrafts] = useState<TwinDraft[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestDraft = async (request: GenerateDraftRequest) => {
    setLoading(true)
    setError(null)
    try {
      const data = await generateDraft({
        ...request,
        draft_count: request.draft_count || 3
      })
      setDrafts(data.drafts || [])
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate draft')
    } finally {
      setLoading(false)
    }
  }

  const clearDraft = () => {
    setDrafts([])
    setError(null)
  }

  // For backward compatibility, return first draft as 'draft'
  const draft = drafts.length > 0 ? drafts[0] : null

  return { draft, drafts, loading, error, requestDraft, clearDraft }
}

