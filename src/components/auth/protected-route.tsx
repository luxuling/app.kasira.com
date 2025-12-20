'use client'

import * as React from 'react'
import { useAuth } from '@/contexts/auth-context'
import { LoadingPage } from '@/components/ui/loading'
import { redirect } from 'next/navigation'

interface ProtectedRouteProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return fallback || <LoadingPage text="Checking authentication..." />
  }

  if (!user) {
    redirect('/auth/login')
  }

  return <>{children}</>
}
