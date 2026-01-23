import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, register } from '@/lib/api/auth'
import { useAuthStore } from '@/store/auth-store'
import type { LoginCredentials, RegisterData } from '@/types'

export function useAuth() {
  const router = useRouter()
  const { setUser } = useAuthStore()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleLogin = async (credentials: LoginCredentials) => {
    setLoading(true)
    setError(null)
    try {
      const response = await login(credentials)
      setUser(response.user)
      router.push('/app/chats')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (data: RegisterData & { avatarFile?: File }) => {
    setLoading(true)
    setError(null)
    try {
      const response = await register(data)
      setUser(response.user)
      router.push('/app/onboarding')
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return { handleLogin, handleRegister, error, loading }
}

