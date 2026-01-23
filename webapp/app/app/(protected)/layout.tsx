'use client'

import { ProtectedRoute } from '@/components/common'
import { Header } from '@/components/common/Header'
import { Sidebar } from '@/components/common/Sidebar'
import { useWebSocket } from '@/hooks/useWebSocket'

function ProtectedLayoutContent({
  children,
}: {
  children: React.ReactNode
}) {
  useWebSocket()

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <Header />
      <div className="flex flex-1 overflow-hidden border-t border-gray-200">
        <Sidebar />
        <main className="flex-1 overflow-hidden bg-white">{children}</main>
      </div>
    </div>
  )
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ProtectedRoute>
      <ProtectedLayoutContent>{children}</ProtectedLayoutContent>
    </ProtectedRoute>
  )
}

