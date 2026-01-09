export interface User {
  id: string
  email: string
  display_name: string
  phone_number?: string
  avatar?: string
  created_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  display_name: string
  phone_number?: string
}

export interface AuthResponse {
  user: User
  access_token: string
}

