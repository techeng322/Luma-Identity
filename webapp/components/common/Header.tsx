'use client'

import { useAuthStore } from '@/store/auth-store'
import { Button, Avatar } from '@/shared/UI'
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
    <header className="h-16 bg-white backdrop-blur-sm border-b border-gray-200 px-6 flex items-center justify-between shadow-sm">
      <Link href="/" className="cursor-pointer hover:opacity-80 transition-opacity">
        <Image 
          src="/logo_white.svg" 
          alt="Luma Identity" 
          width={120} 
          height={32} 
          className="h-[120px] w-auto"
        />
      </Link>
      <div className="flex items-center gap-4">
        <Link 
          href="/app/settings" 
          className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <Avatar
            src={user?.avatar || undefined}
            name={user?.display_name || ''}
            size={36}
          />
          <span className="text-gray-200 text-sm">{user?.display_name}</span>
        </Link>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-sm">
          Logout
        </Button>
      </div>
    </header>
  )
}

