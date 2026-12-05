import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PortalHeader, PortalFooter } from '@/components/PortalHeader';
import { SERVICES, SERVICE_LIST } from '@/lib/services';

export function generateStaticParams() {
  return SERVICE_LIST.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = SERVICES[slug];
  if (!service) return { title: 'Trade Not Found · FORMA' };
  return {
    title: `${service.name} · FORMA Construction Group`,
    description: service.tagline,
  };
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const service = SERVICES[slug];
  if (!service) notFound();

  return (
    <div className="portal-shell">
      <PortalHeader />

      <main className="portal-container">
        <div className="service-tabs" aria-label="Switch construction trade">
          {SERVICE_LIST.map((item) => (
            <Link
              key={item.slug}
              href={`/services/${item.slug}`}
              className={`service-tab${item.slug === service.slug ? ' active' : ''}`}
            >
              <span>{item.index}</span>
              <span>{item.name}</span>
            </Link>
          ))}
          <Link href="/" className="service-tab" style={{ marginLeft: 'auto' }}>
            ← 3D Showcase
          </Link>
        </div>

        <section className="service-hero-split">
          <div className="portal-hero-banner" style={{ marginBottom: 0, display: 'flex', alignItems: 'center' }}>
            <div className="portal-hero-content">
              <div className="portal-eyebrow">
                {service.index} · {service.badge}
              </div>
              <h1>{service.name.toUpperCase()}</h1>
              <p>{service.tagline}</p>
              <div className="portal-btn-row">
                <Link
                  href={`/quote?trade=${encodeURIComponent(service.name)}`}
                  className="portal-btn portal-btn-accent"
                >
                  Request {service.name} Quote →
                </Link>
                <Link href="/get-started" className="portal-btn portal-btn-outline">
                  Get Started
                </Link>
              </div>
            </div>
          </div>

          <div className="service-photo-card">
            <img src={service.heroImage} alt={service.name} />
          </div>
        </section>

        <section className="portal-grid-4" aria-label="Technical Specifications" style={{ marginBottom: '34px' }}>
          {service.metrics.map((metric) => (
            <div key={metric.label} className="kpi-tile">
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </section>

        <div className="portal-section-title">
          <div>
            <h2>Core Division Capabilities</h2>
            <p>Engineered in-house and executed by FORMA field superintendents.</p>
          </div>
        </div>

        <section className="portal-grid-2" style={{ marginBottom: '36px' }}>
          {service.capabilities.map((cap, idx) => (
            <article key={cap.title} className="portal-card">
              <span className="portal-card-num">0{idx + 1} · CAPABILITY</span>
              <h3>{cap.title}</h3>
              <p>{cap.desc}</p>
            </article>
          ))}
        </section>

        <section className="service-hero-split" style={{ alignItems: 'center' }}>
          <div className="portal-card" style={{ padding: '30px' }}>
            <span className="portal-card-num">EXECUTION SEQUENCE</span>
            <h2 style={{ fontSize: '25px', marginBottom: '8px' }}>From Drawings to Final Sign-Off</h2>
            <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '12px', color: '#2b3e47' }}>
              {service.workflow.map((step) => (
                <li key={step} style={{ fontSize: '15px', lineHeight: 1.5 }}>
                  {step}
                </li>
              ))}
            </ol>
            <div className="portal-btn-row" style={{ marginTop: '18px' }}>
              <Link
                href={`/quote?trade=${encodeURIComponent(service.name)}`}
                className="portal-btn portal-btn-primary"
              >
                Start a {service.name} Estimate →
              </Link>
              <Link href="/login" className="portal-btn portal-btn-outline">
                Sign In to Workspace
              </Link>
            </div>
          </div>

          <div className="service-photo-card" style={{ minHeight: '290px' }}>
            <img src={service.secondaryImage} alt={`${service.name} engineering view`} />
          </div>
        </section>
      </main>

      <PortalFooter />
    </div>
  );
}
