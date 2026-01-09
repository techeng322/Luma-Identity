import apiClient from './client'
import type {
  GenerateDraftRequest,
  GenerateDraftResponse,
  TwinDraft,
  IdentityMetrics,
} from '@/types'

export async function generateDraft(
  request: GenerateDraftRequest
): Promise<GenerateDraftResponse> {
  const { data } = await apiClient.post<GenerateDraftResponse>(
    '/twin/draft/generate',
    request
  )
  return data
}

export async function getIdentityMetrics(): Promise<IdentityMetrics> {
  const { data } = await apiClient.get<IdentityMetrics>('/identity/metrics')
  return data
}

