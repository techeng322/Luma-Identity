'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { EarlyAccessForm } from './EarlyAccessForm'
import { Button } from '@/shared/UI'
import { useAuthStore } from '@/store/auth-store'

export function Hero() {
  const [showForm, setShowForm] = useState(false)
  const { isAuthenticated } = useAuthStore()

  return (
    <section 
      className="flex items-center px-4 md:px-6 relative z-10 py-16 md:py-24 lg:py-32 overflow-hidden" 
      style={{ 
        minHeight: 'calc(100vh)',
        backgroundImage: 'url(/background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="max-w-7xl mx-auto w-full text-center space-y-6 md:space-y-8 relative z-10">
        <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto px-4">
          <h1 className="animate-fade-in flex flex-col items-center justify-center gap-2 md:gap-4">
            <span 
              className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-[75px] sm:whitespace-nowrap"
              style={{
                lineHeight: '80%',
                letterSpacing: '0px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                color: '#000000'
              }}
            >
              On-Chain Intelligence
            </span>
            <span 
              className="block text-xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[75px] sm:whitespace-nowrap"
              style={{
                lineHeight: '80%',
                letterSpacing: '0px',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 900,
                color: '#096BFF'
              }}
            >
              Right Where You Communicate.
            </span>
          </h1>
          <p 
            className="max-w-[700px] mx-auto animate-slide-up text-sm md:text-base" 
            style={{ 
              animationDelay: '0.3s',
              lineHeight: '150%',
              fontWeight: 400,
              color: '#898CA9'
            }}
          >
            Luma Identity overlays real-time communication patterns, behavioral insights, and draft suggestions directly in your browser so you never miss a beat.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-56 justify-center pt-4 md:pt-6 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link href={isAuthenticated ? "/app/identity" : "/app/login"}>
              <Button variant="none" size="lg" className="text-sm md:text-base px-6 md:px-8 hover:scale-105 transition-transform w-full sm:w-auto text-blue-600 bg-[#ffffff8D]">
                {isAuthenticated ? 'Go to App' : 'Launch App'}
              </Button>
            </Link>
            <Button 
              onClick={() => setShowForm(true)} 
              variant="none" 
              size="lg" 
              className="text-sm md:text-base px-6 md:px-8 hover:scale-105 transition-transform w-full sm:w-auto text-white"
              style={{
                background: 'linear-gradient(to top right, rgb(215, 244, 247), #a3bde5)'
              }}
            >
              Get Early Access
            </Button>
          </div>
        </div>
      </div>
      {showForm && (
        <EarlyAccessForm onClose={() => setShowForm(false)} />
      )}
    </section>
  )
}

