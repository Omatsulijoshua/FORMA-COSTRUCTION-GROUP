import { PortalHeader, PortalFooter } from '@/components/PortalHeader';
import AuthCard from '@/components/AuthCard';

export const metadata = {
  title: 'Sign In · FORMA Construction Group',
  description: 'Sign in to your FORMA workspace to manage quotes, steel schedules, and active projects.',
};

export default function LoginPage() {
  return (
    <div className="portal-shell">
      <PortalHeader />
      <main className="auth-main">
        <AuthCard mode="login" />
      </main>
      <PortalFooter />
    </div>
  );
}
