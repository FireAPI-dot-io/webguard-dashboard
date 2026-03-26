'use client';

import type { ReactNode } from 'react';
import { LogOut, Shield } from 'lucide-react';
import { sessionManager } from '../../lib/session';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const handleLogout = () => {
    sessionManager.clear();
    // Redirect to parent SSO logout URL or auth/sso
    window.location.href = '/auth/sso';
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] dark:bg-background">
      {/* Premium Header */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-foreground block leading-none">WebGuard</span>
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest mt-1 block">Developer Security</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-xs font-semibold text-foreground leading-none">
                {/* {sessionManager.get()?.fireApiData?.user?.name || sessionManager.get()?.user?.name || 'Developer'} */}
                Health Status
              </span>
              <span className="text-[10px] text-muted-foreground mt-1 uppercase tracking-tighter">100% Uptime</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {children}
        </div>
      </main>

      <footer className="border-t border-border mt-auto py-8">
        <div className="container mx-auto px-4 max-w-7xl text-center">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} WebGuard by FireAPI. Protect your hard work.
          </p>
        </div>
      </footer>
    </div>
  );
}
