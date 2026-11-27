'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { analyze } from '@/lib/scoring';
import Gauge from '@/components/Gauge';
import Read from '@/components/Read';

const EX_SCAM = {
  name: 'QuickEarn Digital',
  cin: '',
  website: 'quickearn.xyz',
  email: 'quickearn99@gmail.com',
  fee: true,
  description:
    'Pay registration fee of Rs 1500 via GPay to confirm your seat. Guaranteed job, no interview. Earn up to Rs 2000 per day. Limited seats, hurry! Join our WhatsApp group.',
};

const EX_GENUINE = {
  name: 'Zoho Corporation',
  cin: 'U72300TN2000PTC046369',
  website: 'zoho.com',
  email: 'campus@zoho.com',
  fee: false,
  description:
    'Six-month software engineering internship under a dedicated mentor. Project deliverables, structured learning milestones, and weekly code reviews. Offer letter and completion certificate provided. Monthly stipend paid directly.',
};

const FEATURES = [
  { dot: '#059669', label: 'Live AI Trust Score' },
  { dot: '#E85334', label: 'CIN MCA Verification' },
  { dot: '#D97706', label: 'Fee & Red-Flag Detection' },
  { dot: '#0D9488', label: 'Verified Complaint History' },
];

export default function Home() {
  const [f, setF]           = useState({ name: '', cin: '', website: '', email: '', fee: false, description: '' });
  const [server, setServer] = useState(null);
  const [busy, setBusy]     = useState(false);
  const [err, setErr]       = useState('');

  const set = (k) => (e) => {
    setServer(null);
    setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  };

  const live  = useMemo(() => analyze(f), [f]);
  const r     = server || live;
  const empty = !f.name && !f.description && !f.website && !f.email && !f.cin;

  const run = async () => {
    setBusy(true); setErr('');
    const res = await fetch('/api/verify', { method: 'POST', body: JSON.stringify(f) });
    const d   = await res.json();
    setBusy(false);
    res.ok ? setServer(d) : setErr(d.error);
  };

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero animate-up" style={{ paddingTop: 32, paddingBottom: 24 }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 16px',
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.78)',
          border: '1px solid rgba(232, 83, 52, 0.28)',
          color: 'var(--brand-dk)',
          fontFamily: 'var(--mono)',
          fontSize: '0.74rem',
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          marginBottom: 14,
          boxShadow: '0 4px 16px rgba(232, 83, 52, 0.1)'
        }}>
          <span style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: 'var(--safe)',
            boxShadow: '0 0 8px rgba(5, 150, 105, 0.6)'
          }} />
          <span>AICTE Anti-Scam Protocol</span>
        </div>

        <h1 style={{ marginBottom: 14 }}>
          Verify internship offers<br />before signing or paying.
        </h1>
        <p className="lead" style={{ marginTop: 8, maxWidth: 660 }}>
          Enter the details received from the recruiter. InternGuard cross-examines the offer text,
          validates Corporate Registration (CIN), domain records, and compares student complaints instantly.
        </p>

        {/* Feature pills */}
        <div className="feature-pills" style={{ margin: '20px 0 28px' }}>
          {FEATURES.map((feat) => (
            <span key={feat.label} className="fpill">
              <span className="dot" style={{ background: feat.dot }} />
              {feat.label}
            </span>
          ))}
        </div>

        <div className="cta-strip" style={{ marginTop: 0 }}>
          <Link href="/internships" className="btn">
            <span>Browse Verified Opportunities</span>
            <span>→</span>
          </Link>
          <Link href="/directory" className="btn outline">Company Directory</Link>
        </div>
      </section>

      {/* ── Checker split layout ── */}
      <div className="split" style={{ marginTop: 22, gap: 24 }}>

        {/* Left – form */}
        <div className="card form animate-up" style={{ animationDelay: '.1s', padding: 28 }}>
          <div className="between" style={{ marginBottom: 20 }}>
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>Offer Details</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="ghost"
                onClick={() => { setServer(null); setF(EX_SCAM); }}
                title="Load sample fraudulent offer"
                style={{
                  fontSize: '0.8rem',
                  padding: '5px 12px',
                  color: '#BE123C',
                  background: 'rgba(225, 29, 72, 0.08)',
                  border: '1px solid rgba(225, 29, 72, 0.2)'
                }}
              >
                Sample Scam
              </button>
              <button
                className="ghost"
                onClick={() => { setServer(null); setF(EX_GENUINE); }}
                title="Load sample verified offer"
                style={{
                  fontSize: '0.8rem',
                  padding: '5px 12px',
                  color: '#047857',
                  background: 'rgba(5, 150, 105, 0.08)',
                  border: '1px solid rgba(5, 150, 105, 0.2)'
                }}
              >
                Sample Genuine
              </button>
            </div>
          </div>

          <label>
            Company name
            <input value={f.name} onChange={set('name')} placeholder="e.g. GreenGrid Energy Pvt Ltd" />
          </label>

          <div className="two">
            <label>
              Website
              <input value={f.website} onChange={set('website')} placeholder="company.in" />
            </label>
            <label>
              Recruiter email
              <input value={f.email} onChange={set('email')} placeholder="hr@company.in" />
            </label>
          </div>

          <label>
            Corporate Registration (CIN - 21 characters)
            <input value={f.cin} onChange={set('cin')} placeholder="U72200KA2015PTC123456" />
          </label>

          <label>
            Offer text / message
            <textarea
              rows={5}
              value={f.description}
              onChange={set('description')}
              placeholder="Paste the internship description, offer email, or WhatsApp message you received."
            />
          </label>

          <label className="check" style={{ marginTop: 8 }}>
            <input type="checkbox" checked={f.fee} onChange={set('fee')} />
            <span>They asked for money (registration, kit, security deposit, exam fee…)</span>
          </label>

          <button
            className="btn"
            onClick={run}
            disabled={busy}
            style={{
              width: '100%',
              justifyContent: 'center',
              marginTop: 10,
              padding: '12px 24px',
              fontSize: '0.94rem'
            }}
          >
            {busy ? 'Running Multi-Factor Inspection…' : 'Inspect Offer & Check Database'}
          </button>
          {err && <p className="err">{err}</p>}
        </div>

        {/* Right – result panel */}
        <aside
          className="card result animate-up"
          data-l={r.level.key}
          style={{ animationDelay: '.2s', padding: 26 }}
        >
          {empty ? (
            <div style={{ textAlign: 'center', padding: '40px 16px' }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(232, 83, 52, 0.1)',
                border: '1px solid rgba(232, 83, 52, 0.25)',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 18px',
                color: 'var(--brand)',
                boxShadow: '0 8px 24px rgba(232, 83, 52, 0.12)'
              }}>
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <h3 style={{ marginBottom: 6, fontSize: '1.2rem' }}>Live AI Trust Scanner</h3>
              <p className="muted" style={{ fontSize: '0.92rem', lineHeight: 1.6 }}>
                Type details or load a sample on the left.<br />
                The confidence meter evaluates signals <strong style={{ color: 'var(--brand-dk)' }}>in real time</strong>.
              </p>
            </div>
          ) : (
            <>
              <Gauge score={r.score} level={r.level} />

              <p className="muted center" style={{ marginTop: 10, fontSize: '0.86rem' }}>
                {server
                  ? <>
                      Stored in the national registry.{' '}
                      {server.history.verifiedComplaints
                        ? <strong style={{ color: 'var(--critical)' }}>{server.history.verifiedComplaints} verified complaints on record. </strong>
                        : ''}
                      <Link href="/directory" style={{ textDecoration: 'underline' }}>Open directory →</Link>
                    </>
                  : 'Real-time estimate from text & domain rules. Run inspection to cross-check records.'
                }
              </p>

              <ul className="signals" style={{ marginTop: 18 }}>
                {r.signals.map((s, i) => (
                  <li key={i} className={s.type} style={{ borderRadius: 10 }}>
                    <b>{s.label}</b>
                    <span>{s.weight > 0 ? '+' : ''}{s.weight}</span>
                    <small>{s.detail}</small>
                  </li>
                ))}
              </ul>

              {f.description && r.matches.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <h3 style={{ marginBottom: 8, color: 'var(--ink-2)', fontSize: '0.9rem' }}>Analyzed Keywords in Offer Text</h3>
                  <Read text={f.description} matches={r.matches} />
                </div>
              )}

              {r.score < 55 && (
                <Link
                  className="btn danger"
                  href={`/report?company=${encodeURIComponent(f.name)}`}
                  style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}
                >
                  Report Fraudulent Offer
                </Link>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}
