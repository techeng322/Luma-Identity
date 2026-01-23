'use client'

import Link from 'next/link'
import Image from 'next/image'
import { RegisterForm } from '@/components/auth'
import { AuthBackground } from '@/shared/UI/AuthBackground'
import { Cursor } from '@/components/Cursor'
import { ClickRipple } from '@/components/ClickRipple'

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden">
      <AuthBackground />
      <Cursor />
      <ClickRipple />
      <header className="h-20 px-6 bg-transparent relative z-50 flex items-center border-b border-neutral-800/50 backdrop-blur-sm">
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
              Create Account
            </h1>
            <p className="text-neutral-400">
              Start building your digital identity
            </p>
          </div>
          <div className="card p-8 space-y-6">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  )
}

