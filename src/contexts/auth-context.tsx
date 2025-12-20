'use client'
import * as React from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { type User, type AuthError } from '@supabase/supabase-js'
import { type AuthState } from '@/lib/auth/types'
import { toast } from 'sonner'

type AuthContextType = Omit<AuthState, 'error'> & {
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)
  const router = useRouter()

  React.useEffect(() => {
    const supabase = createClient()

    async function getInitialUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        setUser(user)
      } catch (error) {
        const authError = error as AuthError
        toast.error('Authentication Error', {
          description: authError.message || 'Failed to get user session'
        })
      } finally {
        setLoading(false)
      }
    }

    getInitialUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      toast.success('Welcome back!', {
        description: 'You have successfully signed in.'
      })

      router.push('/dashboard')
    } catch (error) {
      const authError = error as AuthError

      toast.error('Sign In Failed', {
        description: authError.message || 'Invalid email or password'
      })

      throw error
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      toast.success('Signed out', {
        description: 'You have been successfully signed out.'
      })

      location.reload()
    } catch (error) {
      const authError = error as AuthError

      toast.error('Sign Out Failed', {
        description: authError.message || 'Failed to sign out'
      })

      throw error
    } finally {
      setLoading(false)
    }
  }

  const value = {
    user,
    loading,
    signIn,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
