import * as React from 'react'
import { cn } from '@/lib/utils'

type PageContainerProps = {
  children: React.ReactNode
  className?: string
}

export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={cn('container mx-auto p-6 space-y-6', className)}>
      {children}
    </div>
  )
}

type PageHeaderProps = {
  children: React.ReactNode
  className?: string
}

export function PageHeader({ children, className }: PageHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between', className)}>
      {children}
    </div>
  )
}

type PageTitleProps = {
  children: React.ReactNode
  className?: string
  description?: string
}

export function PageTitle({ children, className, description }: PageTitleProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <h1 className="text-3xl font-bold tracking-tight">{children}</h1>
      {description && (
        <p className="text-muted-foreground">{description}</p>
      )}
    </div>
  )
}

type PageContentProps = {
  children: React.ReactNode
  className?: string
}

export function PageContent({ children, className }: PageContentProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {children}
    </div>
  )
}
