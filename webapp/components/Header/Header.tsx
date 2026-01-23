'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { XIcon, TelegramIcon, DiscordIcon } from '@/shared/Media/Icon'
import { Button } from '@/shared/UI'
import { useAuthStore } from '@/store/auth-store'

export function Header() {
  const { isAuthenticated } = useAuthStore()
  const [scrolled, setScrolled] = useState(false)

  const handleScroll = useCallback(() => {
    const { pageYOffset, scrollY } = window;
    console.log("yOffset", pageYOffset, "scrollY", scrollY);
    setScrolled(window.pageYOffset > 0);
}, [])

  useEffect(() => {

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className="h-16 md:h-20 px-4 md:px-6 fixed top-0 left-0 right-0 z-50 flex items-center transition-colors duration-300"
      style={{
        backgroundColor: scrolled ? '#FFFFFF4D' : 'transparent'
      }}
    >
      <div className="max-w-7xl mx-auto w-full relative z-50">
        <div className="flex flex-row justify-between items-center gap-2 md:gap-4">
          <Link href="/" className="hover:opacity-80 transition-opacity flex-shrink-0">
            <Image
              src="/logo_dark.svg"
              alt="Luma Identity"
              width={300}
              height={120}
              className="h-16 sm:h-20 md:h-24 lg:h-[120px] w-auto"
              priority
            />
          </Link>
          <div className="flex items-center gap-2 md:gap-4">
            <Link href={isAuthenticated ? "/app/identity" : "/app/login"} className="relative z-50">
              <Button className="px-3 md:px-6 py-1.5 md:py-2.5 text-xs md:text-base font-semibold !bg-transparent">
                <span className="hidden sm:inline">{isAuthenticated ? 'Go to App' : 'Launch App'}</span>
                <span className="sm:hidden">App</span>
              </Button>
            </Link>
            <div className="flex gap-1 md:gap-4 relative z-50">
              <a href="#" className="p-1.5 md:p-2 transition-colors rounded-lg hover:bg-gray-100" style={{ color: '#000000' }} aria-label="X">
                <XIcon />
              </a>
              <a href="#" className="p-1.5 md:p-2 transition-colors rounded-lg hover:bg-gray-100" style={{ color: '#000000' }} aria-label="Telegram">
                <TelegramIcon />
              </a>
              <a href="#" className="p-1.5 md:p-2 transition-colors rounded-lg hover:bg-gray-100" style={{ color: '#000000' }} aria-label="Discord">
                <DiscordIcon />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

