'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { MouseParallax } from '@/components/MouseParallax'

const features = [
  {
    title: 'Unmatched Speed',
    description: 'Real-time draft suggestions appear instantly as you type, powered by pattern matching from your communication history.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: 'Unbeatable Accuracy',
    description: 'Learns from your actual communication patterns, not generic templates. Every suggestion reflects your unique voice.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'Uncompromised Security',
    description: 'Your data stays in your database. No external AI services. No data sharing. Privacy by design.',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
  },
]

export function Features() {
  const { ref: sectionRef, isVisible: sectionVisible } = useScrollAnimation()
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation()

  return (
    <section ref={sectionRef} className="py-12 md:py-16 lg:py-24 px-4 md:px-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div ref={titleRef} className={`text-center mb-8 md:mb-12 lg:mb-16 ${titleVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold gradient-text mb-3 md:mb-4 animate-gradient px-4">
            Built for Modern Communication
          </h2>
          <p className="text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Everything you need to communicate smarter, faster, and more authentically.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {features.map((feature, index) => {
            const { ref, isVisible } = useScrollAnimation()
            const delayClass = index === 0 ? 'animate-slide-up' : index === 1 ? 'animate-slide-up-delay-1' : 'animate-slide-up-delay-2'
            
            return (
              <MouseParallax key={index} intensity={0.1}>
                <div
                  ref={ref}
                  className={`card p-6 md:p-8 card-hover group mouse-glow ${isVisible ? delayClass : ''}`}
                >
                  <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-blue-100 flex items-center justify-center mb-4 md:mb-6 border border-blue-300 group-hover:border-blue-500 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <div className={`text-blue-600 ${index === 0 ? 'animate-float-icon' : index === 1 ? 'animate-float-icon-delay' : 'animate-float-icon-delay-2'}`}>
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 md:mb-3 group-hover:text-blue-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors">
                    {feature.description}
                  </p>
                </div>
              </MouseParallax>
            )
          })}
        </div>
      </div>
    </section>
  )
}

