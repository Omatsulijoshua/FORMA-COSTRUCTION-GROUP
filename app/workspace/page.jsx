'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PortalHeader, PortalFooter } from '@/components/PortalHeader';

const FLEET_UNITS = [
  { id: 'FLT-CRN-01', category: 'Tower Crane', model: 'Liebherr 710 HC-L Luffing', capacity: '64 T max', site: 'Apex Logistics Hub', status: 'Active' },
  { id: 'FLT-CRN-04', category: 'Crawler Crane', model: 'Demag CC 3800-1', capacity: '320 T pick', site: 'Harbor Core Tower', status: 'Active' },
  { id: 'FLT-TEL-18', category: 'Telehandler', model: 'Manitou MRT 3060 Rotating', capacity: '6.0 T / 30 m', site: 'Meridian Tower', status: 'Active' },
  { id: 'FLT-FLT-42', category: 'Heavy Flatbed', model: 'Goldhofer 8-Axle Beam Hauler', capacity: '140 T payload', site: 'CNC Shop → Bay 12', status: 'Mobilizing' },
  { id: 'FLT-PMP-09', category: 'Concrete Pump', model: 'Putzmeister M63-5 Boom', capacity: '170 m³/hr', site: 'Harbor Core Tower', status: 'Active' },
];

function badgeClass(status = '') {
  return `status-badge status-${String(status).replace(/\s+/g, '')}`;
}

export default function WorkspacePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [quotes, setQuotes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  // New Project Modal State
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [projName, setProjName] = useState('');
  const [projLocation, setProjLocation] = useState('');
  const [projTrade, setProjTrade] = useState('Steel Structures');
  const [projScale, setProjScale] = useState('');
  const [projCranes, setProjCranes] = useState('2');
  const [projSaving, setProjSaving] = useState(false);

  async function loadWorkspace() {
    try {
      const meRes = await fetch('/api/auth/me', { cache: 'no-store' });
      const meData = await meRes.json();
      if (!meData?.user) {
        setUser(null);
        setAuthChecked(true);
        return;
      }
      setUser(meData.user);
      setAuthChecked(true);

      const [qRes, pRes] = await Promise.all([
        fetch('/api/quotes', { cache: 'no-store' }),
        fetch('/api/projects', { cache: 'no-store' }),
      ]);
      if (qRes.ok) {
        const qData = await qRes.json();
        setQuotes(qData.quotes || []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setProjects(pData.projects || []);
      }
    } catch {
      setAuthChecked(true);
    }
  }

  useEffect(() => {
    loadWorkspace();
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  }

  async function handleStatusChange(quoteId, newStatus) {
    setUpdatingId(quoteId);
    try {
      const res = await fetch(`/api/quotes/${encodeURIComponent(quoteId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuotes((prev) => prev.map((q) => (q.id === quoteId ? data.quote : q)));
        showToast(`Quote ${quoteId} updated to ${newStatus}`);
      }
    } finally {
      setUpdatingId('');
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!projName.trim()) return;
    setProjSaving(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: projName.trim(),
          location: projLocation.trim() || 'Metro Site',
          trade: projTrade,
          scale: projScale.trim() || 'Custom Scope',
          cranesAssigned: Number(projCranes) || 1,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setProjects((prev) => [data.project, ...prev]);
        setProjName('');
        setProjLocation('');
        setProjScale('');
        setProjCranes('2');
        setProjectModalOpen(false);
        setActiveTab('projects');
        showToast(`Project "${data.project.name}" added to dispatch schedule`);
      }
    } finally {
      setProjSaving(false);
    }
  }

  async function handleSignOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const totalCranes = projects.reduce((sum, p) => sum + (Number(p.cranesAssigned) || 0), 0);
  const activeBuildsCount = projects.filter((p) => p.status !== 'Complete').length;

  return (
    <div className="portal-shell">
      <PortalHeader initialUser={user} />

      <main className="portal-container">
        {!authChecked ? (
          <div className="portal-card" style={{ textAlign: 'center', padding: '56px 24px' }}>
            <p className="portal-muted" style={{ margin: 0 }}>Loading FORMA Workspace...</p>
          </div>
        ) : !user ? (
          <div className="portal-card" style={{ maxWidth: '540px', margin: '36px auto', textAlign: 'center', padding: '42px 30px' }}>
            <div className="auth-eyebrow" style={{ justifyContent: 'center' }}>Restricted Portal</div>
            <h1 style={{ margin: '0 0 8px', fontSize: '28px', fontWeight: 800 }}>Sign in to access Workspace</h1>
            <p className="portal-muted" style={{ margin: '0 0 24px' }}>
              Your FORMA Workspace houses live structural quotes, active tower lifts, and heavy fleet schedules.
            </p>
            <div className="portal-btn-row" style={{ justifyContent: 'center' }}>
              <Link href="/login?next=/workspace" className="portal-btn portal-btn-primary">
                Sign In →
              </Link>
              <Link href="/signup?next=/workspace" className="portal-btn portal-btn-outline">
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            <section className="portal-hero-banner" style={{ marginBottom: '26px' }}>
              <div className="portal-hero-content" style={{ maxWidth: '100%' }}>
                <div className="portal-eyebrow">
                  FORMA Operations Workspace · Signed in via {user.provider === 'google' ? 'Google' : 'Email'}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '18px' }}>
                  <div>
                    <h1 style={{ marginBottom: '8px' }}>Welcome, {user.name}</h1>
                    <p style={{ margin: 0 }}>
                      {user.role || 'Project Partner'} · {user.company || 'FORMA Construction Group'} ({user.email})
                    </p>
                  </div>
                  <div className="portal-btn-row">
                    <Link href="/quote" className="portal-btn portal-btn-accent">
                      + New Quote
                    </Link>
                    <button
                      type="button"
                      className="portal-btn portal-btn-outline"
                      onClick={() => setProjectModalOpen(true)}
                    >
                      + Add Build Project
                    </button>
                    <button type="button" className="portal-btn portal-btn-dark" onClick={handleSignOut}>
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {toast && (
              <div className="auth-alert auth-alert-success" role="status" style={{ marginBottom: '20px' }}>
                ✓ {toast}
              </div>
            )}

            <section className="portal-grid-4" aria-label="Workspace Key Metrics">
              <div className="kpi-tile">
                <span>Quote Pipeline</span>
                <strong>{quotes.length}</strong>
              </div>
              <div className="kpi-tile">
                <span>Active Sites</span>
                <strong>{activeBuildsCount} / {projects.length}</strong>
              </div>
              <div className="kpi-tile">
                <span>Cranes Deployed</span>
                <strong>{totalCranes} Units</strong>
              </div>
              <div className="kpi-tile">
                <span>Owned Heavy Fleet</span>
                <strong>310+</strong>
              </div>
            </section>

            <div className="portal-tabs-bar" role="tablist" aria-label="Workspace Views">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'quotes', label: `Quote Requests (${quotes.length})` },
                { id: 'projects', label: `Active Builds (${projects.length})` },
                { id: 'fleet', label: 'Fleet & Cranes' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`portal-tab-btn${activeTab === tab.id ? ' active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {(activeTab === 'overview' || activeTab === 'quotes') && (
              <section style={{ marginBottom: '34px' }}>
                <div className="portal-section-title" style={{ marginTop: 0 }}>
                  <div>
                    <h2>Structural Quote Requests</h2>
                    <p>Live database records from the main 3D site and Quote Request page. Update status directly.</p>
                  </div>
                  <Link href="/quote" className="portal-btn portal-btn-primary">
                    + Submit Quote Request
                  </Link>
                </div>

                <div className="portal-table-wrap">
                  <table className="portal-table">
                    <thead>
                      <tr>
                        <th>Ref ID</th>
                        <th>Client / Company</th>
                        <th>Trade</th>
                        <th>Scope &amp; Scale</th>
                        <th>Target</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {quotes.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="portal-muted" style={{ textAlign: 'center', padding: '28px' }}>
                            No quote requests yet. Click &ldquo;Submit Quote Request&rdquo; to create one.
                          </td>
                        </tr>
                      ) : (
                        quotes.map((q) => (
                          <tr key={q.id}>
                            <td style={{ fontFamily: 'Consolas, monospace', fontWeight: 700, color: '#ff8a62' }}>{q.id}</td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{q.name}</div>
                              <div className="portal-muted" style={{ fontSize: '12.5px' }}>
                                {q.company} · {q.email}
                              </div>
                            </td>
                            <td>
                              <strong>{q.trade}</strong>
                            </td>
                            <td style={{ maxWidth: '300px' }}>
                              <div>{q.scope}</div>
                              <div className="portal-muted" style={{ fontSize: '12px', marginTop: '2px' }}>
                                {q.storeys} · {q.tonnage}
                              </div>
                            </td>
                            <td style={{ whiteSpace: 'nowrap', fontFamily: 'Consolas, monospace', fontSize: '12.5px' }}>
                              {q.targetStart}
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className={badgeClass(q.status)}>{q.status}</span>
                                <select
                                  aria-label={`Change status for ${q.id}`}
                                  className="portal-select"
                                  style={{ minHeight: '34px', padding: '4px 8px', width: 'auto', fontSize: '12.5px' }}
                                  value={q.status}
                                  disabled={updatingId === q.id}
                                  onChange={(e) => handleStatusChange(q.id, e.target.value)}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="In Review">In Review</option>
                                  <option value="Approved">Approved</option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {(activeTab === 'overview' || activeTab === 'projects') && (
              <section style={{ marginBottom: '34px' }}>
                <div className="portal-section-title" style={{ marginTop: 0 }}>
                  <div>
                    <h2>Active Builds &amp; Handovers</h2>
                    <p>Real-time structural milestones across steel framing, concrete cores, and civil works.</p>
                  </div>
                  <button type="button" className="portal-btn portal-btn-outline" onClick={() => setProjectModalOpen(true)}>
                    + Add Build Project
                  </button>
                </div>

                <div className="portal-grid-2">
                  {projects.map((p) => (
                    <article key={p.id} className="portal-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <span className="portal-card-num">{p.id} · {p.trade.toUpperCase()}</span>
                        <span className={badgeClass(p.status)}>{p.status}</span>
                      </div>
                      <h3>{p.name}</h3>
                      <p style={{ margin: 0 }}>
                        {p.location} · <strong>{p.scale}</strong>
                      </p>
                      <div style={{ fontSize: '13px', color: '#c4d5e0', display: 'flex', justifyContent: 'space-between' }}>
                        <span>Current Stage: <strong>{p.activeFloor}</strong></span>
                        <strong>{p.progress}%</strong>
                      </div>
                      <div className="progress-bar-track">
                        <div className="progress-bar-fill" style={{ width: `${Math.min(100, Math.max(4, p.progress))}%` }} />
                      </div>
                      <div className="portal-muted" style={{ fontSize: '12.5px', display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                        <span>Cranes Assigned: {p.cranesAssigned}</span>
                        <Link
                          href={`/services/${p.trade.toLowerCase().includes('concrete') ? 'concrete' : p.trade.toLowerCase().includes('civil') ? 'civil' : 'steel'}`}
                          className="portal-accent-link"
                        >
                          Trade Specs →
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {activeTab === 'fleet' && (
              <section>
                <div className="portal-section-title" style={{ marginTop: 0 }}>
                  <div>
                    <h2>Owned Fleet &amp; Heavy Machinery Dispatch</h2>
                    <p>310+ company-owned cranes, telehandlers, boom pumps, and heavy beam haulers.</p>
                  </div>
                  <Link href="/quote?trade=Civil%20Works" className="portal-btn portal-btn-primary">
                    Reserve Equipment →
                  </Link>
                </div>

                <div className="portal-grid-2" style={{ marginBottom: '22px' }}>
                  <div className="service-photo-card" style={{ minHeight: '220px' }}>
                    <img src="/assets/fleet.jpg" alt="FORMA Heavy Fleet" />
                  </div>
                  <div className="service-photo-card" style={{ minHeight: '220px' }}>
                    <img src="/assets/telehandler.jpg" alt="FORMA Telehandler Equipment" />
                  </div>
                </div>

                <div className="portal-table-wrap">
                  <table className="portal-table">
                    <thead>
                      <tr>
                        <th>Unit ID</th>
                        <th>Category</th>
                        <th>Machine Model</th>
                        <th>Rating</th>
                        <th>Current Assignment</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FLEET_UNITS.map((unit) => (
                        <tr key={unit.id}>
                          <td style={{ fontFamily: 'Consolas, monospace', fontWeight: 700 }}>{unit.id}</td>
                          <td>{unit.category}</td>
                          <td><strong>{unit.model}</strong></td>
                          <td>{unit.capacity}</td>
                          <td>{unit.site}</td>
                          <td><span className={badgeClass(unit.status)}>{unit.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {projectModalOpen && (
        <div
          className="google-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-proj-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !projSaving) setProjectModalOpen(false);
          }}
        >
          <div className="google-modal portal-modal-dark" style={{ maxWidth: '480px' }}>
            <div className="google-modal-head">
              <div className="google-modal-title" id="new-proj-title">
                <span>Add Build Project</span>
              </div>
              <button
                type="button"
                className="google-modal-close"
                onClick={() => setProjectModalOpen(false)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <form className="google-modal-body" onSubmit={handleCreateProject}>
              <div className="auth-field">
                <label className="auth-label" htmlFor="proj-name">Project Name</label>
                <input
                  id="proj-name"
                  className="portal-input"
                  required
                  placeholder="e.g. Skyline Civic Tower"
                  value={projName}
                  onChange={(e) => setProjName(e.target.value)}
                />
              </div>
              <div className="auth-field">
                <label className="auth-label" htmlFor="proj-loc">Site Location</label>
                <input
                  id="proj-loc"
                  className="portal-input"
                  placeholder="e.g. Harbor District Sector 4"
                  value={projLocation}
                  onChange={(e) => setProjLocation(e.target.value)}
                />
              </div>
              <div className="auth-grid-2">
                <div className="auth-field">
                  <label className="auth-label" htmlFor="proj-trade">Division</label>
                  <select
                    id="proj-trade"
                    className="portal-select"
                    value={projTrade}
                    onChange={(e) => setProjTrade(e.target.value)}
                  >
                    <option value="Steel Structures">Steel Structures</option>
                    <option value="Concrete">Concrete</option>
                    <option value="Civil Works">Civil Works</option>
                  </select>
                </div>
                <div className="auth-field">
                  <label className="auth-label" htmlFor="proj-cranes">Cranes Assigned</label>
                  <input
                    id="proj-cranes"
                    className="portal-input"
                    type="number"
                    min="1"
                    max="16"
                    value={projCranes}
                    onChange={(e) => setProjCranes(e.target.value)}
                  />
                </div>
              </div>
              <div className="auth-field">
                <label className="auth-label" htmlFor="proj-scale">Scale / Footprint</label>
                <input
                  id="proj-scale"
                  className="portal-input"
                  placeholder="e.g. 18 Storeys · 32,000 m²"
                  value={projScale}
                  onChange={(e) => setProjScale(e.target.value)}
                />
              </div>
              <div className="portal-btn-row" style={{ marginTop: '8px' }}>
                <button type="submit" className="portal-btn portal-btn-primary" style={{ flex: 1 }} disabled={projSaving}>
                  {projSaving ? 'Saving...' : 'Create Project →'}
                </button>
                <button type="button" className="portal-btn portal-btn-outline" onClick={() => setProjectModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PortalFooter />
    </div>
  );
}
