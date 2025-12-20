import { type User, type AuthError } from '@supabase/supabase-js'

export interface AuthState {
  user: User | null
  loading: boolean
  error: AuthError | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  user: User | null
  error: AuthError | null
}