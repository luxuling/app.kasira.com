'use client'

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { DynamicBreadcrumb } from "@/components/dynamic-breadcrumb"
import { breadcrumbLabels } from "@/lib/routes"

export default function Layout({ children }: { children: React.ReactNode }) {
  const { signOut, loading } = useAuth()
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <main className="min-h-screen bg-background w-full">
          <div className="w-full border-b flex py-4 px-3 items-center gap-3">
            <SidebarTrigger />
            <DynamicBreadcrumb customLabels={breadcrumbLabels} />
            <Button variant="outline" onClick={signOut} isLoading={loading} className="ml-auto">
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </Button>
          </div>
          {children}
        </main>
      </SidebarProvider>
    </ProtectedRoute>
  )
}
