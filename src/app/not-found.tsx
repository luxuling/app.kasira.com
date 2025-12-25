'use client';

import { Button } from '@/components/ui/button';
import { routes } from '@/lib/routes';
import { ArrowLeft, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-xl space-y-8 text-center">
        <div className="space-y-4">
          <h1 className="text-primary text-8xl font-bold md:text-9xl">404</h1>
          <h2 className="text-foreground text-2xl font-semibold md:text-3xl">
            Page Not Found
          </h2>
          <p className="text-muted-foreground mx-auto max-w-md">
            The page you&lsquo;re looking for doesn&#39;t exist or has been
            moved.
          </p>
        </div>

        <div className="flex flex-col justify-center gap-3 pt-4 sm:flex-row">
          <Button size="lg" onClick={() => router.push(routes.dashboard)}>
            <Home className="mr-2 h-4 w-4" />
            Go Home
          </Button>
          <Button size="lg" variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
