'use client'

import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { getCurrentUser } from '@/lib/api/users'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setLoading } = useAuthStore()
  const hasCheckedRef = useRef(false)

  useEffect(() => {
    // Prevent multiple simultaneous calls
    if (hasCheckedRef.current) return
    
    hasCheckedRef.current = true
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser()
        setUser(user)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Only run once on mount

  return <>{children}</>
}

