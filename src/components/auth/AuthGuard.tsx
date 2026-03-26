'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { sessionManager } from '@/lib/session';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!sessionManager.isAuthenticated()) {
      router.replace('/auth/sso?error=unauthorized');
    } else {
      setTimeout(() => setChecked(true), 0);
    }
  }, [router]);

  if (!checked) {
    return null; // or loading spinner
  }

  return <>{children}</>;
}
