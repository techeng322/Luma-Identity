import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { API_URL } from '@/lib/constants'
import { useAuthStore } from '@/store/auth-store'
import { handleWebSocketMessage } from '@/lib/websocket/handlers'

export function useWebSocket() {
  const socketRef = useRef<Socket | null>(null)
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      // Disconnect if not authenticated
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
      return
    }

    // Create Socket.IO connection with authentication
    const socket = io(API_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('WebSocket connected')
    })

    socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason)
    })

    socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error)
    })

    // Listen for all message types
    socket.on('message.sent', (data: any) => {
      handleWebSocketMessage(data)
    })

    socket.on('message.received', (data: any) => {
      handleWebSocketMessage(data)
    })

    socket.on('message.read', (data: any) => {
      handleWebSocketMessage(data)
    })

    socket.on('chat.read', (data: any) => {
      handleWebSocketMessage(data)
    })

    socket.on('chat.updated', (data: any) => {
      handleWebSocketMessage(data)
    })

    socket.on('draft.generated', (data: any) => {
      handleWebSocketMessage(data)
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [isAuthenticated])

  return { socket: socketRef.current }
}

