'use client'

import { useState } from 'react'
import Link from 'next/link'
import { EarlyAccessForm } from './EarlyAccessForm'
import { Button } from '@/shared/UI'
import { useAuthStore } from '@/store/auth-store'

export function Hero() {
  const [showForm, setShowForm] = useState(false)
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="flex items-center px-6 relative z-10 py-32 overflow-hidden" style={{ minHeight: 'calc(100vh - 5rem)' }}>
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400/30 rounded-full animate-float"
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 3) * 20}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + i}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto w-full text-center space-y-8 relative z-10">
        <div className="space-y-6 max-w-4xl mx-auto">
          <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight leading-tight animate-fade-in">
            On-chain intelligence,
            <span className="block gradient-text mt-4 animate-gradient">
              right where you communicate.
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-neutral-400 font-light leading-relaxed max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            Luma Identity overlays real-time communication patterns, behavioral insights, and draft suggestions directly in your browser so you never miss a beat.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 animate-slide-up" style={{ animationDelay: '0.6s' }}>
            <Link href={isAuthenticated ? "/app/identity" : "/app/login"}>
              <Button variant="primary" size="lg" className="text-base px-8 hover:scale-105 transition-transform animate-glow">
                {isAuthenticated ? 'Go to App' : 'Launch App'}
              </Button>
            </Link>
            <Button onClick={() => setShowForm(true)} variant="secondary" size="lg" className="text-base px-8 hover:scale-105 transition-transform">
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

