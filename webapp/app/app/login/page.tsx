'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { useAuthStore } from '@/store/auth-store'
import { LoginForm } from '@/components/auth'
import { LoadingSpinner } from '@/shared/UI'
import { AuthBackground } from '@/shared/UI/AuthBackground'
import { Cursor } from '@/components/Cursor'
import { ClickRipple } from '@/components/ClickRipple'

export default function LoginPage() {
  const { isAuthenticated, isLoading } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/app/identity')
    }
  }, [isAuthenticated, isLoading, router])

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-blue-50 to-blue-100">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Don't render login form if authenticated (redirect will happen)
  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-100 relative overflow-hidden">
      <AuthBackground />
      <Cursor />
      <ClickRipple />
      <header className="h-20 px-6 bg-transparent relative z-50 flex items-center border-b border-gray-300 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto w-full relative z-50">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <Image 
              src="/logo_white.svg" 
              alt="Luma Identity" 
              width={150} 
              height={40} 
              className="h-[120px] w-auto"
              priority
            />
          </Link>
        </div>
      </header>
      <div className="flex items-center justify-center min-h-[calc(100vh-5rem)] px-4 py-12 relative z-10">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold gradient-text">
              Welcome Back
            </h1>
            <p className="text-gray-600">
              Sign in to continue to Luma Identity
            </p>
          </div>
          <div className="card p-8 space-y-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  )
}

