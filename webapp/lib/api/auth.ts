import apiClient from './client'
import type { LoginCredentials, RegisterData, AuthResponse } from '@/types'

export async function login(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>(
    '/auth/login',
    credentials
  )
  return data
}

export async function register(userData: RegisterData & { avatarFile?: File }): Promise<AuthResponse> {
  // If avatarFile is provided, use FormData
  if (userData.avatarFile) {
    const formData = new FormData()
    formData.append('email', userData.email)
    formData.append('password', userData.password)
    formData.append('display_name', userData.display_name)
    if (userData.phone_number) {
      formData.append('phone_number', userData.phone_number)
    }
    formData.append('avatar', userData.avatarFile)
    
    const { data } = await apiClient.post<AuthResponse>(
      '/auth/register',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return data
  }
  
  // Otherwise, use regular JSON
  const { data } = await apiClient.post<AuthResponse>(
    '/auth/register',
    userData
  )
  return data
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout')
}

export async function refreshToken(): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/refresh')
  return data
}

