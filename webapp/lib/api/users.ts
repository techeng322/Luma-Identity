import apiClient from './client'
import type { User } from '@/types'

export interface UpdateProfileData {
  display_name?: string
  phone_number?: string | null
  avatar?: string
  avatarFile?: File
}

export async function updateProfile(
  data: UpdateProfileData
): Promise<User> {
  // If avatarFile is provided, use FormData
  if (data.avatarFile) {
    const formData = new FormData()
    if (data.display_name) {
      formData.append('display_name', data.display_name)
    }
    if (data.phone_number !== undefined) {
      formData.append('phone_number', data.phone_number || '')
    }
    formData.append('avatar', data.avatarFile)
    
    const { data: response } = await apiClient.patch<User>('/users/me', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response
  }
  
  // Otherwise, use regular JSON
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

