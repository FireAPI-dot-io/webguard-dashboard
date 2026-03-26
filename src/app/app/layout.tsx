import AppLayout from '@/components/layouts/AppLayout';
import { AuthGuard } from '@/components/auth/AuthGuard';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppLayout>{children}</AppLayout>
    </AuthGuard>
  );
}
