'use client'

import type { LearnedPattern } from '@/types'

interface PatternListProps {
  patterns: LearnedPattern[]
}

export function PatternList({ patterns }: PatternListProps) {
  if (patterns.length === 0) {
    return (
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold gradient-text">Learned Patterns</h3>
        </div>
        <p className="text-neutral-400 text-sm">
          Patterns will appear here as your digital twin learns from your communication style.
        </p>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 flex items-center justify-center border border-cyan-500/30">
            <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold gradient-text">Learned Patterns</h3>
        </div>
        <span className="text-xs font-semibold text-cyan-400 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20">
          {patterns.length} {patterns.length === 1 ? 'pattern' : 'patterns'}
        </span>
      </div>
      <ul className="space-y-3">
        {patterns.map((pattern, index) => (
          <li
            key={pattern.id}
            className="text-neutral-200 text-sm p-4 bg-neutral-900/50 rounded-lg border border-neutral-800/50 hover:border-cyan-500/30 hover:bg-neutral-900/70 transition-all card-hover"
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center mt-0.5">
                <span className="text-xs text-cyan-400 font-semibold">{index + 1}</span>
              </div>
              <div className="flex-1">
                <p className="text-neutral-200">{pattern.pattern}</p>
                {pattern.created_at && (
                  <p className="text-xs text-neutral-500 mt-1">
                    Learned {new Date(pattern.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

