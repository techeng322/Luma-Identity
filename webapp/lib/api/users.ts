import apiClient from './client'
import type { User } from '@/types'

export interface UpdateProfileData {
  display_name?: string
  phone_number?: string | null
  avatar?: string
}

export async function updateProfile(
  data: UpdateProfileData
): Promise<User> {
  const { data: response } = await apiClient.patch<User>('/users/me', data)
  return response
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>('/users/me')
  return data
}

export interface SearchUserResult {
  id: string
  email: string
  display_name: string
  phone_number?: string
  avatar?: string
}

export async function searchUsers(query: string): Promise<SearchUserResult[]> {
  if (!query || query.trim().length < 2) {
    return []
  }
  const { data } = await apiClient.get<SearchUserResult[]>('/users/search', {
    params: { q: query.trim() },
  })
  return data
}

