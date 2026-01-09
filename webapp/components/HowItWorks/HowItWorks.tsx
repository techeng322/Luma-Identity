'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { MouseParallax } from '@/components/MouseParallax'

const steps = [
  {
    number: '01',
    title: 'Observation',
    description: 'Luma Identity observes how you communicate—your message length, response patterns, and communication style.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Formation',
    description: 'Your digital twin gradually forms, learning from your communication patterns and building a unique profile.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Draft Mode',
    description: 'Receive intelligent draft suggestions that mirror your communication style. Always requiring your manual confirmation.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    ),
  },
]

export function HowItWorks() {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation()

  return (
    <section className="py-24 px-6 relative z-10 bg-neutral-950/30 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-64 h-64 bg-cyan-500 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500 rounded-full blur-3xl animate-pulse-slow-delay" />
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div ref={titleRef} className={`text-center mb-16 ${titleVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4 animate-gradient">
            How It Works
          </h2>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
            Three simple steps to smarter communication
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const { ref, isVisible } = useScrollAnimation()
            const delayClass = index === 0 ? 'animate-scale-in' : index === 1 ? 'animate-scale-in' : 'animate-scale-in'
            const iconDelay = index === 0 ? 'animate-float-icon' : index === 1 ? 'animate-float-icon-delay' : 'animate-float-icon-delay-2'
            
            return (
              <MouseParallax key={index} intensity={0.08}>
                <div
                  ref={ref}
                  className={`relative ${isVisible ? delayClass : ''}`}
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  <div className="card p-8 card-hover h-full group mouse-glow">
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30 group-hover:border-cyan-500/50 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                          <div className={`text-cyan-400 ${iconDelay}`}>
                            {step.icon}
                          </div>
                        </div>
                        <div className="mt-4 text-6xl font-bold gradient-text opacity-20 group-hover:opacity-30 transition-opacity">
                          {step.number}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-2xl font-semibold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-neutral-400 leading-relaxed group-hover:text-neutral-300 transition-colors">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </MouseParallax>
            )
          })}
        </div>
      </div>
    </section>
  )
}

