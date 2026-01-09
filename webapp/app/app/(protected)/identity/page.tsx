'use client'

import { useEffect, useState } from 'react'
import { getIdentityMetrics } from '@/lib/api/twin'
import {
  MetricsDisplay,
  AutonomyLocked,
  PatternList,
  DraftPreview,
} from '@/components/identity'
import { LoadingSpinner } from '@/shared/UI'
import type { IdentityMetrics } from '@/types'

export default function IdentityPage() {
  const [metrics, setMetrics] = useState<IdentityMetrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await getIdentityMetrics()
        setMetrics(data)
      } catch (error) {
        console.error('Failed to fetch metrics:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchMetrics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="p-8 text-center text-neutral-400">
        Failed to load identity metrics
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="p-8 space-y-8 max-w-7xl mx-auto">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold gradient-text tracking-tight">
            Your Identity
          </h1>
          <p className="text-neutral-400">
            Track your digital twin's learning progress and communication patterns
          </p>
        </div>
        <MetricsDisplay metrics={metrics} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PatternList patterns={metrics.learned_patterns || []} />
          <DraftPreview drafts={metrics.recent_drafts || []} />
        </div>
        <AutonomyLocked />
      </div>
    </div>
  )
}

