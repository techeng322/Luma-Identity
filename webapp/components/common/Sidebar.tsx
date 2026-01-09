'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useChatStore } from '@/store/chat-store'
import clsx from 'clsx'

const navItems = [
  { href: '/app/chats', label: 'Chats' },
  { href: '/app/identity', label: 'Identity' },
  { href: '/app/settings', label: 'Settings' },
]

export function Sidebar() {
  const pathname = usePathname()
  const { chats } = useChatStore()
  
  // Calculate total unread count across all chats
  const totalUnread = chats.reduce((sum, chat) => sum + (chat.unread_count || 0), 0)

  return (
    <aside className="w-64 bg-neutral-900/30 border-r border-neutral-800/50 p-4 backdrop-blur-sm">
      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'block px-4 py-3 rounded-lg transition-all duration-200 relative',
              pathname === item.href || pathname.startsWith(item.href + '/')
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
            )}
          >
            <span className="flex items-center justify-between">
              <span className="font-medium">{item.label}</span>
              {item.href === '/app/chats' && totalUnread > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white">
                  {totalUnread > 99 ? '99+' : totalUnread}
                </span>
              )}
            </span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}

