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
    <section className="py-12 md:py-16 lg:py-24 px-4 md:px-6 relative z-10 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-64 h-64 bg-cyan-500 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-blue-500 rounded-full blur-3xl animate-pulse-slow-delay" />
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div ref={titleRef} className={`text-center mb-8 md:mb-12 lg:mb-16 ${titleVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold gradient-text mb-3 md:mb-4 animate-gradient px-4">
            How It Works
          </h2>
          <p className="text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Three simple steps to smarter communication
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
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
                  <div className="card p-6 md:p-8 card-hover h-full group mouse-glow">
                    <div className="flex flex-col sm:flex-row items-start gap-4 md:gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl bg-blue-100 flex items-center justify-center border border-blue-300 group-hover:border-blue-500 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                          <div className={`text-blue-600 ${iconDelay}`}>
                            {step.icon}
                          </div>
                        </div>
                        <div className="mt-3 md:mt-4 text-4xl md:text-6xl font-bold gradient-text opacity-20 group-hover:opacity-30 transition-opacity">
                          {step.number}
                        </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2 md:mb-3 group-hover:text-blue-600 transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-sm md:text-base text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors">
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

