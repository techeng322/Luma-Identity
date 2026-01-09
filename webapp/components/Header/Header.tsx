'use client'

import Link from 'next/link'
import Image from 'next/image'
import { XIcon, TelegramIcon, DiscordIcon } from '@/shared/Media/Icon'
import { Button } from '@/shared/UI'
import { useAuthStore } from '@/store/auth-store'

export function Header() {
  const { isAuthenticated } = useAuthStore()

  return (
    <header className="h-20 px-6 bg-transparent relative z-50 flex items-center backdrop-blur-sm">
      <div className="max-w-7xl mx-auto w-full relative z-50">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <Image 
              src="/logo_dark.svg" 
              alt="Luma Identity" 
              width={300} 
              height={120} 
              className="h-[120px] w-auto"
              priority
            />
          </Link>
          <div className="flex items-center gap-4">
            <Link href={isAuthenticated ? "/app/identity" : "/app/login"} className="relative z-50">
              <Button className="px-6 py-2.5 font-semibold">
                {isAuthenticated ? 'Go to App' : 'Launch App'}
              </Button>
            </Link>
            <div className="flex gap-4 relative z-50">
              <a href="#" className="p-2 hover:text-cyan-400 transition-colors rounded-lg hover:bg-neutral-800/50" aria-label="X">
                <XIcon />
              </a>
              <a href="#" className="p-2 hover:text-cyan-400 transition-colors rounded-lg hover:bg-neutral-800/50" aria-label="Telegram">
                <TelegramIcon />
              </a>
              <a href="#" className="p-2 hover:text-cyan-400 transition-colors rounded-lg hover:bg-neutral-800/50" aria-label="Discord">
                <DiscordIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

