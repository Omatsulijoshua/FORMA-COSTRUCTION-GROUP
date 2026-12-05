import { PortalHeader, PortalFooter } from '@/components/PortalHeader';
import AuthCard from '@/components/AuthCard';

export const metadata = {
  title: 'Create Account · FORMA Construction Group',
  description: 'Create a FORMA Construction account to track structural quotes and live projects.',
};

export default function SignupPage() {
  return (
    <div className="portal-shell">
      <PortalHeader />
      <main className="auth-main">
        <AuthCard mode="signup" />
      </main>
      <PortalFooter />
    </div>
  );
}
