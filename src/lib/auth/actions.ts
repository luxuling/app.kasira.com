import { createClient } from '@/lib/supabase/client'
import { type LoginCredentials, type AuthResponse } from './types'
import { toast } from 'sonner'
import { type AuthError } from '@supabase/supabase-js'

export async function signInWithEmail({ email, password }: LoginCredentials): Promise<AuthResponse> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      toast.error('Login failed: ' + error.message)
      return { user: null, error }
    }

    toast.success('Login successful!')
    return { user: data.user, error: null }
  } catch (error) {
    const authError = error as AuthError
    toast.error('An unexpected error occurred')
    return { user: null, error: authError }
  }
}

export async function signOut(): Promise<{ error: AuthError | null }> {
  try {
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      toast.error('Sign out failed: ' + error.message)
      return { error }
    }
    
    toast.success('Signed out successfully')
    return { error: null }
  } catch (error) {
    toast.error('An unexpected error occurred during sign out')
    return { error: error as AuthError }
  }
}

export async function getCurrentUser() {
  try {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    return { user, error }
  } catch (error) {
    return { user: null, error }
  }
}