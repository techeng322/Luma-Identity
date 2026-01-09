'use client'

import type { IdentityMetrics } from '@/types'

interface MetricsDisplayProps {
  metrics: IdentityMetrics
}

export function MetricsDisplay({ metrics }: MetricsDisplayProps) {
  const metricsData = [
    {
      label: 'Learning Progress',
      value: `${Math.round(metrics.learning_progress)}%`,
      color: 'from-cyan-400 to-blue-400',
    },
    {
      label: 'Stability Score',
      value: `${Math.round(metrics.stability_score)}%`,
      color: 'from-blue-400 to-purple-400',
    },
    {
      label: 'Draft Acceptance',
      value: `${Math.round(metrics.draft_acceptance_rate)}%`,
      color: 'from-purple-400 to-cyan-400',
    },
    {
      label: 'Edit Distance',
      value: metrics.average_edit_distance.toFixed(2),
      color: 'from-cyan-400 to-purple-400',
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metricsData.map((metric) => (
        <div
          key={metric.label}
          className="card p-6 card-hover"
        >
          <p className="text-sm text-neutral-400 mb-3 font-medium">{metric.label}</p>
          <p
            className={`text-4xl font-bold bg-gradient-to-r ${metric.color} bg-clip-text text-transparent`}
          >
            {metric.value}
          </p>
        </div>
      ))}
    </div>
  )
}

