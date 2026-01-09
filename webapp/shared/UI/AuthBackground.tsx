'use client'

export function AuthBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Warm gradient overlay - completely different from landing page */}
      <div className="absolute inset-0 bg-gradient-to-b from-amber-950/10 via-orange-950/5 to-rose-950/10 animate-gradient" />
      
      {/* Dot pattern instead of grid - organic feel */}
      <div 
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'radial-gradient(circle, rgb(251, 146, 60) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          backgroundPosition: '0 0, 20px 20px',
        }}
      />
      
      {/* Large flowing orbs with warm colors */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-amber-500/6 rounded-full blur-3xl animate-pulse-slow" style={{ 
        transform: 'translate(30%, -30%)',
        animationDuration: '12s'
      }} />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-orange-500/6 rounded-full blur-3xl animate-pulse-slow-delay" style={{ 
        transform: 'translate(-30%, 30%)',
        animationDuration: '15s'
      }} />
      <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-rose-500/5 rounded-full blur-3xl animate-pulse-slow" style={{ 
        transform: 'translate(-50%, -50%)',
        animationDuration: '18s'
      }} />
      
      {/* Flowing wave-like shapes */}
      <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgb(251, 146, 60)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="rgb(244, 63, 94)" stopOpacity="0.2" />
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
      
      {/* Geometric shapes instead of simple orbs */}
      <div className="absolute top-1/4 right-1/3 w-32 h-32 border border-amber-400/10 rotate-45 animate-rotate-slow" style={{ animationDuration: '40s' }} />
      <div className="absolute bottom-1/3 left-1/4 w-24 h-24 border border-orange-400/10 rotate-12 animate-rotate" style={{ animationDuration: '30s' }} />
      
      {/* Radial spotlight effects */}
      <div 
        className="absolute top-1/4 left-1/2 w-full h-full"
        style={{
          background: 'radial-gradient(ellipse 800px 600px at 50% 30%, rgba(251, 146, 60, 0.08) 0%, transparent 70%)',
        }}
      />
      <div 
        className="absolute bottom-1/4 right-1/3 w-full h-full"
        style={{
          background: 'radial-gradient(ellipse 600px 500px at 70% 80%, rgba(244, 63, 94, 0.06) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}

