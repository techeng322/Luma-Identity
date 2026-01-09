'use client'

import { useEffect, useState } from 'react'

export function Cursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [clicked, setClicked] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Only show custom cursor on non-touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    if (isTouchDevice) return

    setIsVisible(true)

    const updateCursor = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
    }

    const handleClick = () => {
      setClicked(true)
      setTimeout(() => setClicked(false), 300)
    }

    const handleMouseEnter = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button') || target.closest('.card-hover')) {
        setIsHovering(true)
      }
    }

    const handleMouseLeave = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a') || target.closest('button') || target.closest('.card-hover')) {
        setIsHovering(false)
      }
    }

    window.addEventListener('mousemove', updateCursor)
    window.addEventListener('click', handleClick)
    document.addEventListener('mouseover', handleMouseEnter)
    document.addEventListener('mouseout', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', updateCursor)
      window.removeEventListener('click', handleClick)
      document.removeEventListener('mouseover', handleMouseEnter)
      document.removeEventListener('mouseout', handleMouseLeave)
    }
  }, [])

  if (!isVisible) return null

  return (
    <>
      {/* Custom cursor dot with white/black gradient and bulge effect */}
      <div
        className={`fixed top-0 left-0 pointer-events-none z-[9999] transition-transform duration-300 ease-out ${
          isHovering ? 'scale-150' : 'scale-100'
        }`}
        style={{
          transform: `translate(${position.x - 8}px, ${position.y - 8}px)`,
        }}
      >
        <div
          className={`w-4 h-4 rounded-full transition-all duration-300 ${
            isHovering
              ? 'shadow-[0_0_15px_rgba(255,255,255,0.3),inset_0_1px_2px_rgba(255,255,255,0.2)]'
              : clicked
              ? 'scale-150 shadow-[0_0_20px_rgba(255,255,255,0.4),inset_0_1px_3px_rgba(255,255,255,0.3)]'
              : 'shadow-[0_0_8px_rgba(255,255,255,0.2),inset_0_1px_1px_rgba(255,255,255,0.1)]'
          }`}
          style={{
            background: isHovering
              ? 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(0,0,0,0.3) 100%)'
              : clicked
              ? 'radial-gradient(circle, rgba(255,255,255,0.4) 0%, rgba(0,0,0,0.4) 100%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.2) 100%)',
          }}
        />
      </div>

      {/* Cursor trail with gradient and depth */}
      <div
        className="fixed top-0 left-0 pointer-events-none z-[9998] transition-opacity duration-500"
        style={{
          transform: `translate(${position.x - 20}px, ${position.y - 20}px)`,
          opacity: isHovering ? 0.6 : 0.2,
        }}
      >
        <div 
          className="w-10 h-10 rounded-full blur-xl shadow-[0_0_30px_rgba(255,255,255,0.1)]"
          style={{
            background: 'radial-gradient(circle, rgba(255,255,255,0.15) 0%, rgba(0,0,0,0.15) 100%)',
          }}
        />
      </div>
    </>
  )
}

