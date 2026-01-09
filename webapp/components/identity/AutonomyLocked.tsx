'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/shared/UI'

export function AutonomyLocked() {
  const router = useRouter()

  const handleActivate = () => {
    router.push('/app/coming-soon')
  }

  return (
    <div className="card p-8 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
          <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-semibold gradient-text">Autonomy Locked</h2>
          <p className="text-sm text-neutral-400">
            Advanced features require activation
          </p>
        </div>
      </div>
      <p className="text-neutral-300 leading-relaxed">
        Autonomy mode allows your digital twin to act independently. Activation requires Identity Token.
      </p>
      <Button
        variant="secondary"
        disabled
        onClick={handleActivate}
        className="opacity-50 cursor-not-allowed"
      >
        Activate with Token
      </Button>
    </div>
  )
}

