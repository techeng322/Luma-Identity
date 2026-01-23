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
    <aside className="w-64 bg-gray-50 border-r border-gray-200 p-4 backdrop-blur-sm">
      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              'block px-4 py-3 rounded-lg transition-all duration-200 relative',
              pathname === item.href || pathname.startsWith(item.href + '/')
                ? 'bg-gradient-to-r from-blue-500/10 to-cyan-500/10 text-blue-600 border border-blue-300/50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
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

