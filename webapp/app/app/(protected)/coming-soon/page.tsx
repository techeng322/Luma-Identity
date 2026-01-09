'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/shared/UI'

export default function ComingSoonPage() {
  const router = useRouter()

  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center space-y-8 max-w-md px-4">
        <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
          <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div className="space-y-3">
          <h1 className="text-5xl font-bold gradient-text tracking-tight">
            Coming Soon
          </h1>
          <p className="text-neutral-400 text-lg leading-relaxed">
            Autonomy activation with Identity Token will be available soon.
          </p>
        </div>
        <Button onClick={() => router.back()} size="lg">
          Go Back
        </Button>
      </div>
    </div>
  )
}

