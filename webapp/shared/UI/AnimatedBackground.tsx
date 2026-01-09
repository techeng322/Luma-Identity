'use client'

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Very subtle base gradient - minimal color */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0a] via-[#0b0b0b] to-[#0a0a0a]" />
      
      {/* Extremely subtle grid pattern - almost invisible */}
      <div 
        className="absolute inset-0 opacity-[0.01]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />
      
      {/* Very subtle, minimal orbs - much reduced opacity */}
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(94, 225, 218, 0.02)' }} />
      <div className="absolute bottom-20 right-10 w-[500px] h-[500px] rounded-full blur-3xl" style={{ backgroundColor: 'rgba(166, 157, 202, 0.02)' }} />
    </div>
  )
}

