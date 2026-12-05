'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function QuoteFormClient() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [trade, setTrade] = useState('Steel Structures');
  const [storeys, setStoreys] = useState('');
  const [tonnage, setTonnage] = useState('');
  const [targetStart, setTargetStart] = useState('2026-Q3');
  const [scope, setScope] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdQuote, setCreatedQuote] = useState(null);

  useEffect(() => {
    try {
      const t = new URLSearchParams(window.location.search).get('trade');
      if (t) setTrade(t);
    } catch {}
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setName((prev) => prev || data.user.name || '');
          setEmail((prev) => prev || data.user.email || '');
          setCompany((prev) => prev || data.user.company || '');
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || 'Direct Client',
          trade,
          storeys: storeys.trim() || 'TBD',
          tonnage: tonnage.trim() || 'Estimated on review',
          targetStart,
          scope: scope.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not submit quote request. Please check your entries.');
        setSubmitting(false);
        return;
      }
      setCreatedQuote(data.quote);
      setSubmitting(false);
    } catch {
      setError('Network error submitting quote. Please try again.');
      setSubmitting(false);
    }
  }

  function resetForm() {
    setCreatedQuote(null);
    setScope('');
    setStoreys('');
    setTonnage('');
    setError('');
  }

  return (
    <>
      <section className="portal-hero-banner">
        <div className="portal-hero-content">
          <div className="portal-eyebrow">Estimating &amp; Structural Engineering Desk</div>
          <h1>REQUEST A PROJECT QUOTE</h1>
          <p>
            Share your structural framing, slipform concrete, or heavy civil requirements. Every
            submission is logged directly into our engineering pipeline with a trackable reference ID.
          </p>
        </div>
      </section>

      <div className="service-hero-split">
        <div className="portal-card" style={{ padding: '32px' }}>
          {createdQuote ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <span className="status-badge status-Approved" style={{ alignSelf: 'flex-start' }}>
                ✓ Received &amp; Logged in Database
              </span>
              <h2 style={{ fontSize: '28px' }}>Quote Reference: {createdQuote.id}</h2>
              <p>
                Thank you, <strong>{createdQuote.name}</strong>. Our senior structural estimator has
                received your <strong>{createdQuote.trade}</strong> brief and will respond to{' '}
                <strong>{createdQuote.email}</strong> within 24 business hours.
              </p>

              <div
                style={{
                  background: '#f5f8f7',
                  border: '1px solid #dce6e1',
                  borderRadius: '12px',
                  padding: '16px 18px',
                  display: 'grid',
                  gap: '8px',
                  fontSize: '14px',
                }}
              >
                <div><strong>Company:</strong> {createdQuote.company}</div>
                <div><strong>Trade:</strong> {createdQuote.trade}</div>
                <div><strong>Scale / Tonnage:</strong> {createdQuote.storeys} · {createdQuote.tonnage}</div>
                <div><strong>Target Mobilization:</strong> {createdQuote.targetStart}</div>
                <div><strong>Scope:</strong> {createdQuote.scope}</div>
              </div>

              <div className="portal-btn-row" style={{ marginTop: '8px' }}>
                <Link href="/workspace" className="portal-btn portal-btn-primary">
                  Track in Workspace →
                </Link>
                <button type="button" onClick={resetForm} className="portal-btn portal-btn-outline">
                  Submit Another Request
                </button>
                <Link href="/" className="portal-btn portal-btn-ghost">
                  ← 3D Showcase
                </Link>
              </div>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <h2 style={{ margin: '0 0 4px', fontSize: '23px' }}>Project Specification Form</h2>
              <p style={{ margin: '0 0 10px', fontSize: '14px', color: '#5b6c75' }}>
                Fields marked required are stored directly in the FORMA backend.
              </p>

              {error && (
                <div className="auth-alert auth-alert-error" role="alert">
                  {error}
                </div>
              )}

              <div className="auth-grid-2">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-name">Your Name *</label>
                  <input
                    id="q-name"
                    className="portal-input"
                    required
                    placeholder="Elena Rostova"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-email">Work Email *</label>
                  <input
                    id="q-email"
                    className="portal-input"
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-grid-2">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-company">Company / Developer</label>
                  <input
                    id="q-company"
                    className="portal-input"
                    placeholder="Meridian Urban Developments"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-trade">Primary Trade *</label>
                  <select
                    id="q-trade"
                    className="portal-select"
                    value={trade}
                    onChange={(e) => setTrade(e.target.value)}
                  >
                    <option value="Steel Structures">Steel Structures</option>
                    <option value="Concrete">Concrete</option>
                    <option value="Civil Works">Civil Works</option>
                    <option value="Turnkey Multi-Trade">Turnkey Multi-Trade Package</option>
                  </select>
                </div>
              </div>

              <div className="auth-grid-2">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-storeys">Height / Span</label>
                  <input
                    id="q-storeys"
                    className="portal-input"
                    placeholder="e.g. 16 Storeys or 85m span"
                    value={storeys}
                    onChange={(e) => setStoreys(e.target.value)}
                  />
                </div>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="q-tonnage">Est. Tonnage / Concrete Vol.</label>
                  <input
                    id="q-tonnage"
                    className="portal-input"
                    placeholder="e.g. 2,800 T or 12,000 m³"
                    value={tonnage}
                    onChange={(e) => setTonnage(e.target.value)}
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="q-start">Target Mobilization Window</label>
                <select
                  id="q-start"
                  className="portal-select"
                  value={targetStart}
                  onChange={(e) => setTargetStart(e.target.value)}
                >
                  <option value="Immediate (30 Days)">Immediate (Within 30 Days)</option>
                  <option value="2026-Q2">2026 · Q2</option>
                  <option value="2026-Q3">2026 · Q3</option>
                  <option value="2026-Q4">2026 · Q4</option>
                  <option value="2027-Q1">2027 · Q1 or Later</option>
                </select>
              </div>

              <div className="auth-field">
                <label className="auth-label" htmlFor="q-scope">Project Scope &amp; Site Notes *</label>
                <textarea
                  id="q-scope"
                  className="portal-textarea"
                  rows={4}
                  required
                  placeholder="Describe structural requirements, site access constraints, crane needs, or target handover dates..."
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={submitting}>
                <span>{submitting ? 'Logging Quote Request...' : 'Submit Quote Request →'}</span>
              </button>
            </form>
          )}
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="service-photo-card" style={{ minHeight: '240px' }}>
            <img src="/assets/tower-raised.jpg" alt="FORMA Structural Steel Erection" />
          </div>

          <div className="portal-card">
            <span className="portal-card-num">WHAT HAPPENS NEXT</span>
            <h3>24-Hour Engineering Review</h3>
            <p>
              1. Your scope receives an instant <strong>FRM-2026</strong> tracking ID.<br />
              2. A lead estimator reviews steel tonnage, crane lifts, and fleet routing.<br />
              3. Track live status updates (Pending → In Review → Approved) right inside your{' '}
              <Link href="/workspace" style={{ color: '#1a5e4b', fontWeight: 700 }}>
                FORMA Workspace
              </Link>.
            </p>
            <div className="portal-btn-row" style={{ marginTop: '8px' }}>
              <Link href="/services/steel" className="portal-btn portal-btn-outline" style={{ flex: 1 }}>
                Steel Specs
              </Link>
              <Link href="/services/concrete" className="portal-btn portal-btn-outline" style={{ flex: 1 }}>
                Concrete
              </Link>
              <Link href="/services/civil" className="portal-btn portal-btn-outline" style={{ flex: 1 }}>
                Civil
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
