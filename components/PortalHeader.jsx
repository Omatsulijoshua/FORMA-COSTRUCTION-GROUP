'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'F';
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase();
}

export function PortalHeader({ initialUser = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(initialUser);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) setUser(data?.user || null);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  async function handleSignOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setUser(null);
    setMenuOpen(false);
    router.push('/login');
    router.refresh();
  }

  const navItems = [
    { href: '/', label: '3D Showcase' },
    { href: '/services/steel', label: 'Services', match: '/services' },
    { href: '/quote', label: 'Request Quote' },
    { href: '/get-started', label: 'Get Started' },
  ];

  return (
    <>
      <header className="portal-header">
        <Link href="/" className="portal-brand" aria-label="FORMA Home">
          <span>
            FORMA<b>.</b>
          </span>
          <span className="portal-brand-tag">PORTAL</span>
        </Link>

        <nav className="portal-nav" aria-label="Portal Navigation">
          {navItems.map((item) => {
            const isActive = item.match
              ? pathname?.startsWith(item.match)
              : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`portal-nav-link${isActive ? ' active' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
          {user && (
            <Link
              href="/workspace"
              className={`portal-nav-link${pathname === '/workspace' ? ' active' : ''}`}
            >
              Workspace
            </Link>
          )}
        </nav>

        <div className="portal-header-actions">
          {user ? (
            <>
              <Link href="/workspace" className="portal-user-pill">
                <span className="portal-avatar">{getInitials(user.name)}</span>
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="portal-btn portal-btn-outline"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="portal-btn portal-btn-ghost">
                Sign In
              </Link>
              <Link href="/signup" className="portal-btn portal-btn-primary">
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="portal-burger"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </header>

      <div className={`portal-mobile-drawer${menuOpen ? ' open' : ''}`} role="navigation" aria-label="Mobile Navigation">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="portal-nav-link">
            {item.label}
          </Link>
        ))}
        {user ? (
          <>
            <Link href="/workspace" className="portal-btn portal-btn-primary">
              Open Workspace ({user.name.split(' ')[0]})
            </Link>
            <button type="button" onClick={handleSignOut} className="portal-btn portal-btn-outline">
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link href="/login" className="portal-btn portal-btn-outline">
              Sign In
            </Link>
            <Link href="/signup" className="portal-btn portal-btn-primary">
              Create Account
            </Link>
          </>
        )}
      </div>
    </>
  );
}

export function PortalFooter() {
  return (
    <footer className="portal-footer">
      <div>
        <strong>FORMA Construction Group</strong> · Structural Steel, Concrete &amp; Civil Works
      </div>
      <div className="portal-footer-links">
        <Link href="/">3D Showcase</Link>
        <Link href="/get-started">Get Started</Link>
        <Link href="/services/steel">Steel</Link>
        <Link href="/services/concrete">Concrete</Link>
        <Link href="/services/civil">Civil</Link>
        <Link href="/quote">Request Quote</Link>
        <Link href="/login">Sign In</Link>
        <Link href="/workspace">Workspace</Link>
      </div>
    </footer>
  );
}
