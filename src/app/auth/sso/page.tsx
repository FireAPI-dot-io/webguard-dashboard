'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { sessionManager } from '@/lib/session';

/**
 * SSO Authentication Page for WebGuard
 * 
 * This page serves as a landing point for users redirected from the FireAPI marketplace.
 * It performs a 3-step handshake:
 * 1. Validates the SSO token with FireAPI backend.
 * 2. Mirrors the session data to WebGuard's own backend.
 * 3. Persists the session locally and redirects to the dashboard.
 */

const SSO_MESSAGES = [
  'Initializing SSO…',
  'Validating FireAPI token…',
  'Fetching user permissions…',
  'SSO verification successful'
];

const FIREAPI_SSO_VERIFY_URL = process.env.NEXT_PUBLIC_FIREAPI_SSO_VERIFY_URL;
const WEBGUARD_API_URL = process.env.NEXT_PUBLIC_WEBGUARD_API_URL;

function SSOContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get('token');

    if (!token) {
      setError('No SSO token provided');
      setTimeout(() => router.push('/auth/error'), 2000);
      return;
    }

    // Sequential message display
    const messageInterval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        if (prev < SSO_MESSAGES.length - 1) {
          return prev + 1;
        }
        clearInterval(messageInterval);
        return prev;
      });
    }, 800);

    const verifySSOToken = async () => {
      try {
        if (!FIREAPI_SSO_VERIFY_URL || !WEBGUARD_API_URL) {
          throw new Error('SSO configuration is missing. Please check your environment variables.');
        }

        // Step 1: Verify token with FireAPI
        const fireApiResponse = await fetch(FIREAPI_SSO_VERIFY_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ token }),
        });

        if (!fireApiResponse.ok) {
          throw new Error('Failed to verify SSO token with FireAPI');
        }

        const fireApiData = await fireApiResponse.json();

        if (!fireApiData.success) {
          throw new Error(fireApiData.message || 'Invalid SSO token');
        }

        // Step 2: Create/Update user in WebGuard backend
        const webguardResponse = await fetch(`${WEBGUARD_API_URL}/api/users/sso-login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            userData: fireApiData.data,
          }),
        });

        if (!webguardResponse.ok) {
          throw new Error('Failed to authenticate with WebGuard');
        }

        const webguardData = await webguardResponse.json();

        // Step 3: Store session
        sessionManager.set({
          user: webguardData.data.user,
          token: token,
          fireApiData: fireApiData.data,
        });

        // Step 4: Redirect to dashboard
        router.push('/app/dashboard');
      } catch (error) {
        console.error('SSO verification error:', error);
        setError(error instanceof Error ? error.message : 'SSO verification failed');
        setTimeout(() => router.push('/auth/error'), 2000);
      }
    };

    verifySSOToken();

    return () => {
      clearInterval(messageInterval);
    };
  }, [searchParams, router]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center space-y-6 py-12">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground">WebGuard</h1>
          <p className="text-sm text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">WebGuard</h1>
        <p className="text-sm text-muted-foreground">SSO Authentication</p>
      </div>

      <div className="relative">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>

      <div className="text-center space-y-2 min-h-[60px]">
        {SSO_MESSAGES.slice(0, currentMessageIndex + 1).map((message, index) => (
          <p
            key={index}
            className={`text-sm transition-opacity duration-300 ${index === currentMessageIndex
              ? 'text-foreground font-medium opacity-100'
              : 'text-muted-foreground opacity-60'
              }`}
          >
            {message}
          </p>
        ))}
      </div>
    </div>
  );
}

export default function SSOPage() {
  return (
    <Suspense fallback={<div className="flex justify-center"><Loader2 className="animate-spin" /></div>}>
      <SSOContent />
    </Suspense>
  );
}
