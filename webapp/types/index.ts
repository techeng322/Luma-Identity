export * from './auth'
export * from './chat'
export * from './message'
export * from './twin'

// Landing page types
export interface FormSubmission {
  email: string
  name: string
  role?: string
  reason?: string
}

export interface ApiResponse {
  success?: boolean
  error?: string
}

