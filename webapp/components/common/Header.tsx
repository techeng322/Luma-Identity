'use client'

import { useAuthStore } from '@/store/auth-store'
import { Button } from '@/shared/UI'
import { logout } from '@/lib/api/auth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

export function Header() {
  const { user, logout: logoutStore } = useAuthStore()
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    logoutStore()
    router.push('/app/login')
  }

  return (
    <header className="h-16 bg-neutral-900/50 backdrop-blur-sm border-b border-neutral-800/50 px-6 flex items-center justify-between">
      <Link href="/" className="cursor-pointer hover:opacity-80 transition-opacity">
        <Image 
          src="/logo_dark.svg" 
          alt="Luma Identity" 
          width={120} 
          height={32} 
          className="h-[120px] w-auto"
        />
      </Link>
      <div className="flex items-center gap-4">
        <span className="text-neutral-300 text-sm">{user?.display_name}</span>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-sm">
          Logout
        </Button>
      </div>
    </header>
  )
}

