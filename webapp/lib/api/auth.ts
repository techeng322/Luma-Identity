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

export async function register(userData: RegisterData): Promise<AuthResponse> {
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

