export interface TwinDraft {
  draft_text: string
  confidence: number
  style_tags?: string[]
  reasoning?: string
}

export interface GenerateDraftRequest {
  chat_id: string
  recent_messages_count?: number
  draft_count?: number
}

export interface GenerateDraftResponse {
  drafts: TwinDraft[]
  count: number
}

export interface IdentityMetrics {
  learning_progress: number
  stability_score: number
  draft_acceptance_rate: number
  average_edit_distance: number
  learned_patterns?: LearnedPattern[]
  recent_drafts?: Array<TwinDraft & { created_at?: string }>
}

export interface LearnedPattern {
  id: string
  pattern: string
  created_at: string
}

