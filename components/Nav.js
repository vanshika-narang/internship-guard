'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const TICKER_ITEMS = [
  { dot: '#059669', text: 'Zoho Corporation — CIN Verified (Trust 88/100)' },
  { dot: '#E11D48', text: 'Alert: "QuickEarn Digital" flagged for ₹1,500 registration fee' },
  { dot: '#059669', text: 'Razorpay — Backend & Fintech Internships Open' },
  { dot: '#D97706', text: 'Tip: Never pay a security deposit or kit fee for an internship' },
  { dot: '#059669', text: 'ISRO / AICTE Portal — 26+ Screened Opportunities Live' },
  { dot: '#E85334', text: 'Check CIN on MCA21 before signing any offer letter' },
];

export default function Nav() {
  const [u, setU] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/auth')
      .then((r) => r.json())
      .then((d) => setU(d.user))
      .catch(() => {});
  }, []);

  const out = async () => {
    await fetch('/api/auth', { method: 'POST', body: JSON.stringify({ action: 'logout' }) });
    location.href = '/';
  };

  const navLinks = [
    { href: '/', label: 'Check Offer' },
    { href: '/internships', label: 'Internships', badge: '26+' },
    { href: '/directory', label: 'Directory' },
    { href: '/report', label: 'Report' },
    { href: '/dashboard', label: 'Dashboard' },
    ...(u?.role === 'admin' ? [{ href: '/admin', label: 'Moderate' }] : [])
  ];

  return (
    <>
      <header className="nav">
        <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
          {/* Brand Logo */}
          <Link href="/" className="logo">
            <div style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'var(--brand-grd)',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 6px 18px rgba(232, 83, 52, 0.32)',
              flexShrink: 0
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontFamily: 'var(--display)', fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--ink)', lineHeight: 1.05 }}>
                InternGuard
              </span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: '0.62rem', color: 'var(--accent)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Verified Protocol
              </span>
            </div>
          </Link>

          {/* Navigation Tabs with hover & active effects */}
          <nav className="nav-links">
            {navLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span style={{
                      fontSize: '0.64rem',
                      padding: '2px 7px',
                      borderRadius: 999,
                      background: isActive ? 'rgba(255, 255, 255, 0.25)' : 'rgba(13, 148, 136, 0.14)',
                      color: isActive ? '#fff' : 'var(--accent)',
                      fontWeight: 700,
                      fontFamily: 'var(--mono)'
                    }}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}

            <div style={{ width: 1, height: 22, background: 'rgba(24, 21, 18, 0.12)', margin: '0 6px' }} />

            {u ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 12px',
                  borderRadius: 999,
                  background: 'rgba(255, 255, 255, 0.75)',
                  border: '1px solid var(--glass-border)'
                }}>
                  <span style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: 'var(--brand-grd)',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: '#fff'
                  }}>
                    {u.name?.charAt(0) || 'U'}
                  </span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--ink)' }}>{u.name}</span>
                </div>
                <button
                  className="ghost"
                  onClick={out}
                  style={{ fontSize: '0.82rem', padding: '6px 10px' }}
                  title="Sign out"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn sm"
                style={{ marginLeft: 4, padding: '8px 18px', fontSize: '0.84rem' }}
              >
                Sign In →
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* Live Security Ticker */}
      <div className="ticker-wrap" aria-label="Live verification ticker">
        <div className="ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((t, idx) => (
            <span key={idx} className="ticker-item">
              <span className="ticker-dot" style={{ background: t.dot }} />
              <span>{t.text}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
