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
    <section ref={sectionRef} className="py-24 px-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div ref={titleRef} className={`text-center mb-16 ${titleVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4 animate-gradient">
            Built for Modern Communication
          </h2>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
            Everything you need to communicate smarter, faster, and more authentically.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const { ref, isVisible } = useScrollAnimation()
            const delayClass = index === 0 ? 'animate-slide-up' : index === 1 ? 'animate-slide-up-delay-1' : 'animate-slide-up-delay-2'
            
            return (
              <MouseParallax key={index} intensity={0.1}>
                <div
                  ref={ref}
                  className={`card p-8 card-hover group mouse-glow ${isVisible ? delayClass : ''}`}
                >
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-6 border border-cyan-500/30 group-hover:border-cyan-500/50 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <div className={`text-cyan-400 ${index === 0 ? 'animate-float-icon' : index === 1 ? 'animate-float-icon-delay' : 'animate-float-icon-delay-2'}`}>
                      {feature.icon}
                    </div>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-400 leading-relaxed group-hover:text-neutral-300 transition-colors">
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

