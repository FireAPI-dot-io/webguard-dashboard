'use client';

import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';

export default function AuthErrorPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-12">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
        <AlertCircle className="w-8 h-8 text-destructive" />
      </div>

      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold text-foreground">Authentication Failed</h1>
        <p className="text-sm text-muted-foreground max-w-md">
          We couldn&apos;t verify your SSO credentials. Please contact your administrator or try again.
        </p>
      </div>

      <button
        onClick={() => router.push('/auth/sso')}
        className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:opacity-90 transition-opacity"
        style={{ boxShadow: 'var(--shadow-btn)' }}
      >
        Try Again
      </button>
    </div>
  );
}
