'use client'

import Link from 'next/link'
import { Button } from '@/shared/UI'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { MouseParallax } from '@/components/MouseParallax'
import { useAuthStore } from '@/store/auth-store'

export function CTA() {
  const { ref, isVisible } = useScrollAnimation()
  const { isAuthenticated } = useAuthStore()

  return (
    <section className="py-24 px-6 relative z-10 overflow-hidden">
      {/* Animated background glow */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-500 rounded-full blur-3xl animate-pulse-slow-delay" />
      </div>
      
      <div className="max-w-4xl mx-auto relative z-10">
        <MouseParallax intensity={0.05}>
          <div 
            ref={ref}
            className={`card p-12 text-center space-y-8 mouse-glow ${isVisible ? 'animate-scale-in' : ''}`}
          >
          <div className="space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold gradient-text animate-gradient">
              Ready to Build Your Digital Identity?
            </h2>
            <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
              Start communicating smarter today. Free to use, no subscription required.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href={isAuthenticated ? "/app/identity" : "/app/login"}>
              <Button variant="primary" size="lg" className="text-base px-8 hover:scale-105 transition-transform animate-glow">
                {isAuthenticated ? 'Go to App' : 'Launch App'}
              </Button>
            </Link>
            <Link href="/app/register">
              <Button variant="secondary" size="lg" className="text-base px-8 hover:scale-105 transition-transform">
                Create Account
              </Button>
            </Link>
          </div>
          <div className="pt-4 flex items-center justify-center gap-6 text-sm text-neutral-500">
            {[
              { text: 'Free Forever', delay: '0s' },
              { text: 'No Credit Card', delay: '0.1s' },
              { text: 'Privacy First', delay: '0.2s' },
            ].map((item, index) => (
              <div 
                key={index}
                className={`flex items-center gap-2 ${isVisible ? 'animate-slide-up' : ''}`}
                style={{ animationDelay: `${0.3 + index * 0.1}s` }}
              >
                <svg className="w-5 h-5 text-green-400 animate-float-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="hover:text-green-400 transition-colors">{item.text}</span>
              </div>
            ))}
          </div>
          </div>
        </MouseParallax>
      </div>
    </section>
  )
}

