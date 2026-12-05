import Link from 'next/link';
import { PortalHeader, PortalFooter } from '@/components/PortalHeader';
import { SERVICE_LIST } from '@/lib/services';

export const metadata = {
  title: 'Get Started · FORMA Construction Group',
  description: 'Choose your path: sign in to FORMA Workspace, create an account, or request a structural quote.',
};

export default function GetStartedPage() {
  return (
    <div className="portal-shell">
      <PortalHeader />

      <main className="portal-container">
        <section className="portal-hero-banner">
          <div className="portal-hero-content">
            <div className="portal-eyebrow">Onboarding · Project Mobilization</div>
            <h1>BUILD HEAVY. START HERE.</h1>
            <p>
              Whether you are tracking an active high-rise steel erection, pricing a post-tensioned
              concrete core, or mobilizing civil infrastructure, pick how you want to begin with FORMA.
            </p>
            <div className="portal-btn-row">
              <Link href="/login" className="portal-btn portal-btn-accent">
                Sign In to Workspace →
              </Link>
              <Link href="/signup" className="portal-btn portal-btn-outline">
                Create New Account
              </Link>
              <Link href="/quote" className="portal-btn portal-btn-dark">
                Request Structural Quote
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Choose your workflow">
          <div className="portal-grid-3">
            <article className="portal-card portal-card-hover">
              <span className="portal-card-num">01 · EXISTING PARTNERS &amp; STAFF</span>
              <h2>Sign In</h2>
              <p>
                Access live crane dispatch schedules, structural steel submittals, active build
                progress, and quote approvals inside the FORMA Workspace.
              </p>
              <div style={{ marginTop: '8px' }}>
                <Link href="/login" className="portal-btn portal-btn-primary" style={{ width: '100%' }}>
                  Sign In →
                </Link>
              </div>
            </article>

            <article className="portal-card portal-card-hover">
              <span className="portal-card-num">02 · NEW CLIENTS &amp; ENGINEERS</span>
              <h2>Create Account</h2>
              <p>
                Register with email or Google in seconds to save project scopes, coordinate with our
                structural engineers, and track fabrication milestones.
              </p>
              <div style={{ marginTop: '8px' }}>
                <Link href="/signup" className="portal-btn portal-btn-outline" style={{ width: '100%' }}>
                  Create Account →
                </Link>
              </div>
            </article>

            <article className="portal-card portal-card-hover">
              <span className="portal-card-num">03 · FAST ESTIMATION</span>
              <h2>Get a Project Quote</h2>
              <p>
                Have drawings, tonnage estimates, or a target mobilization quarter? Submit your scope
                directly to our estimating desk with instant reference tracking.
              </p>
              <div style={{ marginTop: '8px' }}>
                <Link href="/quote" className="portal-btn portal-btn-dark" style={{ width: '100%' }}>
                  Open Quote Form →
                </Link>
              </div>
            </article>
          </div>
        </section>

        <div className="portal-section-title">
          <div>
            <h2>Explore Our Core Trades</h2>
            <p>Owned fleet, in-house CNC fabrication, and turnkey field erection across three divisions.</p>
          </div>
          <Link href="/" className="portal-btn portal-btn-outline">
            ← Back to 3D Showcase
          </Link>
        </div>

        <section className="portal-grid-3" aria-label="Core Construction Trades">
          {SERVICE_LIST.map((service) => (
            <article key={service.slug} className="portal-card portal-card-hover" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ height: '185px', background: '#0b1824', position: 'relative', overflow: 'hidden' }}>
                <img
                  src={service.heroImage}
                  alt={service.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    padding: '5px 10px',
                    borderRadius: '999px',
                    background: 'rgba(11, 24, 36, 0.84)',
                    color: '#fff',
                    font: '700 11px/1 Consolas, monospace',
                    letterSpacing: '0.1em',
                  }}
                >
                  {service.index} · {service.name.toUpperCase()}
                </span>
              </div>
              <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                <h3>{service.name}</h3>
                <p>{service.tagline}</p>
                <div className="portal-btn-row" style={{ marginTop: '6px' }}>
                  <Link href={`/services/${service.slug}`} className="portal-btn portal-btn-outline" style={{ flex: 1 }}>
                    View Specs
                  </Link>
                  <Link
                    href={`/quote?trade=${encodeURIComponent(service.name)}`}
                    className="portal-btn portal-btn-primary"
                    style={{ flex: 1 }}
                  >
                    Quote →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
