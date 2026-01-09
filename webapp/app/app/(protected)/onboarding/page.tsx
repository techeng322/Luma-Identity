'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/shared/UI'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'

function OnboardingContent() {
  const router = useRouter()

  const handleContinue = async () => {
    // Mark onboarding as complete
    router.push('/app/chats')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#0a0a0a]">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-bold gradient-text tracking-tight">
            Welcome to Luma Identity
          </h1>
          <p className="text-neutral-400 text-lg">
            Your digital twin is ready to learn
          </p>
        </div>
        <div className="card p-8 space-y-8">
          <div className="space-y-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold gradient-text">How It Works</h2>
            </div>
            <p className="text-neutral-300 leading-relaxed pl-13">
              Luma Identity observes how you communicate and gradually forms a
              digital replica of your behavior, language, and decision-making
              patterns.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold gradient-text">You're in Control</h2>
            </div>
            <p className="text-neutral-300 leading-relaxed pl-13">
              This replica does not act independently. It proposes draft
              responses that reflect how you would reply, always requiring
              explicit confirmation.
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold gradient-text">Draft Mode Only</h2>
            </div>
            <p className="text-neutral-300 leading-relaxed pl-13">
              All suggestions are drafts that you can accept, edit, or reject.
              Nothing is sent automatically.
            </p>
          </div>
          <Button onClick={handleContinue} className="w-full" size="lg">
            Get Started
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function OnboardingPage() {
  return (
    <ProtectedRoute>
      <OnboardingContent />
    </ProtectedRoute>
  )
}

