'use client'

export function AuthBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* White to blue gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50 to-blue-100" />
      
      {/* Subtle grid pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(59, 130, 246, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />
      
      {/* Subtle blue orbs */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-400/8 rounded-full blur-3xl animate-pulse-slow" style={{ 
        transform: 'translate(30%, -30%)',
        animationDuration: '12s'
      }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-500/6 rounded-full blur-3xl animate-pulse-slow-delay" style={{ 
        transform: 'translate(-30%, 30%)',
        animationDuration: '15s'
      }} />
      <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-blue-300/5 rounded-full blur-3xl animate-pulse-slow" style={{ 
        transform: 'translate(-50%, -50%)',
        animationDuration: '18s'
      }} />
      
      {/* Flowing wave-like shapes with blue gradient */}
      <svg className="absolute inset-0 w-full h-full opacity-8" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="rgb(37, 99, 235)" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <path
          d="M0,400 Q300,200 600,400 T1200,400 L1200,800 L0,800 Z"
          fill="url(#waveGradient1)"
          className="animate-float"
          style={{ animationDuration: '20s' }}
        />
        <path
          d="M0,600 Q400,400 800,600 T1200,600 L1200,800 L0,800 Z"
          fill="url(#waveGradient1)"
          className="animate-float-delay"
          style={{ animationDuration: '25s', opacity: 0.5 }}
        />
      </svg>
      
      {/* Geometric shapes with blue borders */}
      <div className="absolute top-1/4 right-1/3 w-32 h-32 border border-blue-300/10 rotate-45 animate-rotate-slow" style={{ animationDuration: '40s' }} />
      <div className="absolute bottom-1/3 left-1/4 w-24 h-24 border border-blue-400/10 rotate-12 animate-rotate" style={{ animationDuration: '30s' }} />
      
      {/* Radial spotlight effects with blue */}
      <div 
        className="absolute top-1/4 left-1/2 w-full h-full"
        style={{
          background: 'radial-gradient(ellipse 800px 600px at 50% 30%, rgba(59, 130, 246, 0.06) 0%, transparent 70%)',
        }}
      />
      <div 
        className="absolute bottom-1/4 right-1/3 w-full h-full"
        style={{
          background: 'radial-gradient(ellipse 600px 500px at 70% 80%, rgba(37, 99, 235, 0.05) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}

