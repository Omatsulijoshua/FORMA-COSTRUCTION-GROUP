'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.29v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.99-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l3.99 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

function RightArrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const PRESET_GOOGLE_ACCOUNTS = [
  { name: 'Marcus Vance', email: 'marcus.vance@gmail.com', company: 'FORMA Structural Team', initials: 'MV' },
  { name: 'Elena Rostova', email: 'elena.rostova@meridiandev.com', company: 'Meridian Urban Developments', initials: 'ER' },
  { name: 'Alex Rivera', email: 'alex.rivera@gmail.com', company: 'Rivera Civil Consultants', initials: 'AR' },
];

export default function AuthCard({ mode = 'login', nextPath = '/workspace' }) {
  const router = useRouter();
  const isLogin = mode === 'login';

  const [resolvedNext, setResolvedNext] = useState(nextPath);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleOpen, setGoogleOpen] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  useEffect(() => {
    try {
      const n = new URLSearchParams(window.location.search).get('next');
      if (n && n.startsWith('/') && !n.startsWith('//')) setResolvedNext(n);
    } catch {}
  }, []);

  const safeNext =
    typeof resolvedNext === 'string' && resolvedNext.startsWith('/') && !resolvedNext.startsWith('//')
      ? resolvedNext
      : '/workspace';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const payload = isLogin
        ? { email: email.trim(), password }
        : {
            name: name.trim(),
            company: company.trim() || 'Independent Partner',
            email: email.trim(),
            password,
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Authentication failed. Please check your details.');
        setLoading(false);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Unable to reach FORMA server. Please try again.');
      setLoading(false);
    }
  }

  async function submitGoogleAccount(accountEmail, accountName) {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: accountEmail.trim(),
          name: accountName?.trim() || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Google sign-in failed.');
        setLoading(false);
        return;
      }
      setGoogleOpen(false);
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Unable to complete Google sign-in right now.');
      setLoading(false);
    }
  }

  function fillDemoCredentials() {
    setEmail('demo@forma.com');
    setPassword('Forma2026!');
    setError('');
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-eyebrow">FORMA Construction Portal</div>
          <h1>{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p>
            {isLogin
              ? 'Sign in to manage active lifts, structural quotes, and project schedules.'
              : 'Set up your FORMA account to submit specs and track build milestones.'}
          </p>
        </div>

        {error && (
          <div className="auth-alert auth-alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="auth-grid-2">
              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  className="auth-input"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="auth-field">
                <label className="auth-label" htmlFor="auth-company">
                  Company
                </label>
                <input
                  id="auth-company"
                  className="auth-input"
                  type="text"
                  autoComplete="organization"
                  placeholder="Meridian Developers"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              className="auth-input"
              type="email"
              required
              autoComplete="email"
              placeholder="you@forma.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <div className="auth-label-row">
              <label className="auth-label" htmlFor="auth-password">
                Password
              </label>
            </div>
            <div className="auth-input-wrap">
              <input
                id="auth-password"
                className="auth-input"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                placeholder={isLogin ? 'Enter your password' : 'Create a password (min 6 chars)'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: '66px' }}
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-btn" disabled={loading}>
            <span>{loading ? (isLogin ? 'Signing in...' : 'Creating account...') : isLogin ? 'Sign In' : 'Create Account'}</span>
            <RightArrow />
          </button>
        </form>

        <div className="auth-divider">
          <span>or continue with Google</span>
        </div>

        <button
          type="button"
          className="auth-google-btn"
          disabled={loading}
          onClick={() => setGoogleOpen(true)}
        >
          <GoogleLogo />
          <span>Continue with Google</span>
        </button>

        {isLogin && (
          <div className="auth-demo-box">
            <div>
              <strong>Demo account:</strong> demo@forma.com · Forma2026!
            </div>
            <button type="button" className="auth-demo-btn" onClick={fillDemoCredentials}>
              Fill Demo
            </button>
          </div>
        )}

        <div className="auth-footer">
          {isLogin ? (
            <>
              New to FORMA? <Link href="/signup">Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link href="/login">Sign in</Link>
            </>
          )}
        </div>
      </div>

      {googleOpen && (
        <div
          className="google-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="google-picker-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !loading) setGoogleOpen(false);
          }}
        >
          <div className="google-modal">
            <div className="google-modal-head">
              <div className="google-modal-title" id="google-picker-title">
                <GoogleLogo />
                <span>Choose a Google Account</span>
              </div>
              <button
                type="button"
                className="google-modal-close"
                onClick={() => setGoogleOpen(false)}
                aria-label="Close Google sign-in modal"
              >
                ×
              </button>
            </div>

            <div className="google-modal-body">
              <p style={{ margin: '0 0 6px', fontSize: '13px', color: '#5c6e77' }}>
                Select an account to continue to <strong>FORMA Workspace</strong>:
              </p>

              {PRESET_GOOGLE_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  className="google-account-row"
                  disabled={loading}
                  onClick={() => submitGoogleAccount(acct.email, acct.name)}
                >
                  <span className="google-account-avatar">{acct.initials}</span>
                  <span>
                    <div className="google-account-name">{acct.name}</div>
                    <div className="google-account-email">{acct.email}</div>
                  </span>
                </button>
              ))}

              <div className="auth-divider" style={{ margin: '10px 0 6px' }}>
                <span>or use another Google email</span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customGoogleEmail.trim()) {
                    submitGoogleAccount(customGoogleEmail, customGoogleName);
                  }
                }}
                style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
              >
                <input
                  className="auth-input"
                  type="text"
                  placeholder="Full name (optional)"
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                />
                <input
                  className="auth-input"
                  type="email"
                  required
                  placeholder="your.name@gmail.com"
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                />
                <button type="submit" className="auth-submit-btn" disabled={loading}>
                  <span>{loading ? 'Connecting...' : 'Continue with Google'}</span>
                  <RightArrow />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
