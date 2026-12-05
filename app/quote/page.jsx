import { PortalHeader, PortalFooter } from '@/components/PortalHeader';
import QuoteFormClient from './QuoteFormClient';

export const metadata = {
  title: 'Request a Structural Quote · FORMA Construction Group',
  description: 'Submit structural steel, concrete core, or civil works project specifications for rapid engineering estimation.',
};

export default function QuotePage() {
  return (
    <div className="portal-shell">
      <PortalHeader />
      <main className="portal-container">
        <QuoteFormClient />
      </main>
      <PortalFooter />
    </div>
  );
}
