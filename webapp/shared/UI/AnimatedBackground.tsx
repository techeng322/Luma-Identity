'use client'

export function AnimatedBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* White to blue gradient background */}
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
      
      {/* Subtle blue orbs for depth */}
      <div className="absolute top-20 left-10 w-96 h-96 rounded-full blur-3xl" style={{ backgroundColor: 'rgba(59, 130, 246, 0.08)' }} />
      <div className="absolute bottom-20 right-10 w-[500px] h-[500px] rounded-full blur-3xl" style={{ backgroundColor: 'rgba(37, 99, 235, 0.06)' }} />
    </div>
  )
}

