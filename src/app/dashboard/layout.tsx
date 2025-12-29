'use client';

import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';
import { DynamicBreadcrumb } from '@/components/dynamic-breadcrumb';
import { breadcrumbLabels } from '@/lib/routes';
import { PrinterStatus } from '@/components/printer-status';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { signOut, loading } = useAuth();
  return (
    <ProtectedRoute>
      <SidebarProvider>
        <AppSidebar />
        <main className="bg-background min-h-screen w-full">
          <div className="flex w-full items-center gap-3 border-b px-3 py-4">
            <SidebarTrigger />
            <DynamicBreadcrumb customLabels={breadcrumbLabels} />
            <div className="ml-auto flex items-center gap-3">
              <PrinterStatus />
              <Button variant="outline" onClick={signOut} isLoading={loading}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
          {children}
        </main>
      </SidebarProvider>
    </ProtectedRoute>
  );
}
