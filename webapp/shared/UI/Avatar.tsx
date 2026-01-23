'use client'

import { useMemo, useState, useEffect } from 'react'
import { API_URL } from '@/lib/constants'

interface AvatarProps {
  src?: string | null
  name?: string
  size?: number
  className?: string
}

export function Avatar({ src, name = '', size = 40, className = '' }: AvatarProps) {
  const [imageError, setImageError] = useState(false)

  const avatarUrl = useMemo(() => {
    if (!src) return null
    
    // If it's a data URL (SVG initials), return as is
    if (src.startsWith('data:')) {
      return src
    }
    
    // If it's a relative path (user_id/avatar/filename), construct full URL
    if (src.includes('/avatar/')) {
      return `${API_URL}/api/users/avatar/${src}`
    }
    
    // Otherwise, assume it's already a full URL
    return src
  }, [src])

  const initials = useMemo(() => {
    if (!name || !name.trim()) return '?'
    
    const words = name.trim().split(' ')
    if (words.length === 0) return '?'
    
    const firstInitial = words[0][0]?.toUpperCase() || ''
    
    if (words.length > 1) {
      const lastInitial = words[words.length - 1][0]?.toUpperCase() || ''
      return `${firstInitial}${lastInitial}`
    }
    
    return firstInitial
  }, [name])

  const backgroundColor = useMemo(() => {
    const colors = [
      '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981',
      '#EF4444', '#06B6D4', '#F97316', '#84CC16', '#6366F1'
    ]
    const colorIndex = initials.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length
    return colors[colorIndex]
  }, [initials])

  // Reset error state when src changes
  useEffect(() => {
    setImageError(false)
  }, [src])

  if (avatarUrl && !imageError) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'Avatar'}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
        onError={() => setImageError(true)}
      />
    )
  }

  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-semibold ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor,
        fontSize: size * 0.4,
      }}
    >
      {initials}
    </div>
  )
}

