'use client'

import { useEffect, useState } from 'react'

interface Ripple {
  x: number
  y: number
  id: number
  size: number
}

export function ClickRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([])

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      
      // Skip if clicking on buttons or links (they have their own effects)
      if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.closest('button') || target.closest('a')) {
        return
      }

      const newRipple: Ripple = {
        x: e.clientX,
        y: e.clientY,
        id: Date.now(),
        size: Math.random() * 100 + 150, // Random size between 150-250px
      }

      setRipples((prev) => [...prev, newRipple])

      // Remove ripple after animation
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== newRipple.id))
      }, 1000)
    }

    window.addEventListener('click', handleClick)

    return () => {
      window.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-[9997] overflow-hidden">
      {ripples.map((ripple) => (
        <div
          key={ripple.id}
          className="absolute rounded-full border-2 border-white/30 animate-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            transform: 'translate(-50%, -50%)',
            '--ripple-size': `${ripple.size}px`,
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.1) 100%)',
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}

