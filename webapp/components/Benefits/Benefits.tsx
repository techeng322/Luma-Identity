'use client'

import { useScrollAnimation } from '@/hooks/useScrollAnimation'
import { useEffect, useState } from 'react'
import { MouseParallax } from '@/components/MouseParallax'

const benefits = [
  {
    title: 'Pattern-Based Intelligence',
    description: 'No AI required. Uses your actual communication history to generate suggestions that truly match your style.',
    stat: '100%',
    statLabel: 'Pattern-Based',
  },
  {
    title: 'Privacy First',
    description: 'All processing happens locally. Your data never leaves your database. No external services, no data sharing.',
    stat: '0',
    statLabel: 'External APIs',
  },
  {
    title: 'Always in Control',
    description: 'Every draft requires your explicit confirmation. Nothing is sent automatically. You decide what to send.',
    stat: '100%',
    statLabel: 'User Control',
  },
]

function AnimatedStat({ stat, isVisible }: { stat: string; isVisible: boolean }) {
  const [displayValue, setDisplayValue] = useState('0')

  useEffect(() => {
    if (!isVisible) return

    if (stat.includes('%')) {
      const num = parseInt(stat)
      let current = 0
      const increment = num / 30
      const timer = setInterval(() => {
        current += increment
        if (current >= num) {
          setDisplayValue(stat)
          clearInterval(timer)
        } else {
          setDisplayValue(`${Math.floor(current)}%`)
        }
      }, 50)
      return () => clearInterval(timer)
    } else {
      setDisplayValue(stat)
    }
  }, [isVisible, stat])

  return <div className="text-3xl md:text-4xl lg:text-5xl font-bold gradient-text mb-2 animate-gradient">{displayValue}</div>
}

export function Benefits() {
  const { ref: titleRef, isVisible: titleVisible } = useScrollAnimation()

  return (
    <section className="py-12 md:py-16 lg:py-24 px-4 md:px-6 relative z-10">
      <div className="max-w-7xl mx-auto">
        <div ref={titleRef} className={`text-center mb-8 md:mb-12 lg:mb-16 ${titleVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold gradient-text mb-3 md:mb-4 animate-gradient px-4">
            Why Choose Luma Identity
          </h2>
          <p className="text-base md:text-lg lg:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Built with privacy, control, and authenticity at its core
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {benefits.map((benefit, index) => {
            const { ref, isVisible } = useScrollAnimation()
            const delayClass = index === 0 ? 'animate-scale-in' : index === 1 ? 'animate-scale-in' : 'animate-scale-in'
            
            return (
              <MouseParallax key={index} intensity={0.1}>
                <div
                  ref={ref}
                  className={`card p-6 md:p-8 card-hover text-center group mouse-glow ${isVisible ? delayClass : ''}`}
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  <div className="mb-4 md:mb-6">
                    <AnimatedStat stat={benefit.stat} isVisible={isVisible} />
                    <div className="text-xs md:text-sm text-blue-600 font-semibold uppercase tracking-wider group-hover:text-blue-700 transition-colors">
                      {benefit.statLabel}
                    </div>
                  </div>
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2 md:mb-3 group-hover:text-blue-600 transition-colors">
                    {benefit.title}
                  </h3>
                  <p className="text-sm md:text-base text-gray-600 leading-relaxed group-hover:text-gray-700 transition-colors">
                    {benefit.description}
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

