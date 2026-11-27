'use client';

import Link from 'next/link';
import { useEffect, useState, useRef, useMemo } from 'react';
import { analyze } from '@/lib/scoring';
import './listings.css';

const DOMAINS = [
  'All Domains',
  'Tech & Software',
  'AI & Data Science',
  'Design & Creative',
  'Product & Management',
  'Finance & Business',
  'Marketing & Media',
  'Core Engineering'
];

const FAST_TAGS = ['Remote', 'React', 'AI / ML', 'UI/UX', 'Bengaluru', '₹25,000+'];

function csv(t) {
  const rows = [];
  let r = [], c = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; }
      else if (ch === '"') q = false;
      else c += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { r.push(c); c = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      r.push(c); rows.push(r); r = []; c = '';
    } else c += ch;
  }
  if (c || r.length) { r.push(c); rows.push(r); }
  const [h, ...b] = rows;
  return b.filter((x) => x.length > 1).map((x) => Object.fromEntries(h.map((k, idx) => [k.trim(), x[idx] || ''])));
}

// ── SVG Icon Helper Components ────────────────────────────────────
function IconGlobe({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function IconBuilding({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
      <line x1="9" y1="22" x2="9" y2="2" />
      <path d="M8 6h.01M16 6h.01M8 10h.01M16 10h.01M8 14h.01M16 14h.01M8 18h.01M16 18h.01" />
    </svg>
  );
}

function IconGitBranch({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  );
}

function IconPin({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function IconBanknote({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  );
}

function IconClock({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function IconShieldCheck({ size = 16, color = '#059669' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <polyline points="9 12 11 14 15 10" />
    </svg>
  );
}

function IconHeart({ size = 17, filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#f43f5e' : 'none'} stroke={filled ? '#f43f5e' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function IconShare({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  );
}

function IconSearch({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export default function Internships() {
  // Query & Filter states
  const [q, setQ] = useState('');
  const [mode, setMode] = useState('all');
  const [domain, setDomain] = useState('All Domains');
  const [minScore, setMinScore] = useState(0);
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('grid');
  const [onlySaved, setOnlySaved] = useState(false);

  // Data states
  const [data, setData] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Bookmarking / Shortlist
  const [savedIds, setSavedIds] = useState([]);

  // Toast notifications state
  const [toasts, setToasts] = useState([]);
  const showToast = (message, icon = '✓') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  // Modals state
  const [selectedListing, setSelectedListing] = useState(null);
  const [detailsTab, setDetailsTab] = useState('overview'); // 'overview' | 'signals' | 'company'
  const [showAddModal, setShowAddModal] = useState(false);

  // New Internship Form state
  const [newForm, setNewForm] = useState({
    title: '',
    company: '',
    domain: 'Tech & Software',
    mode: 'Remote',
    location: '',
    stipend: '₹15,000/month',
    duration: '3 months',
    website: '',
    applyUrl: '',
    email: '',
    cin: '',
    skills: 'React, Node.js, TypeScript',
    description: 'Structured internship with a dedicated technical supervisor and project deliverables. Offer letter and completion certificate provided upon completion.'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live score preview for modal form
  const liveFormAnalysis = useMemo(() => {
    return analyze({
      name: newForm.company,
      website: newForm.website,
      email: newForm.email,
      cin: newForm.cin,
      description: newForm.description
    });
  }, [newForm]);

  // Load Saved IDs from LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('internguard_saved');
      if (stored) setSavedIds(JSON.parse(stored));
    } catch (e) {}
  }, []);

  const toggleSave = (id, title, e) => {
    if (e) e.stopPropagation();
    setSavedIds((prev) => {
      const isAlready = prev.includes(id);
      const next = isAlready ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('internguard_saved', JSON.stringify(next));
      } catch (err) {}
      if (!isAlready) {
        showToast(`Saved "${title || 'Opportunity'}" to your shortlist!`, '❤️');
      } else {
        showToast('Removed from saved shortlist', '✕');
      }
      return next;
    });
  };

  const copyShareLink = (url, title, e) => {
    if (e) e.stopPropagation();
    navigator.clipboard?.writeText(url || window.location.href);
    showToast(`Copied application link for ${title}!`, '📋');
  };

  // Interactive Mouse Spotlight tracking
  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  };

  // Global keyboard shortcut '/' to focus search
  useEffect(() => {
    const handleKeyDownGlobal = (e) => {
      if (e.key === '/' && document.activeElement !== searchInputRef.current && !showAddModal && !selectedListing) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDownGlobal);
    return () => window.removeEventListener('keydown', handleKeyDownGlobal);
  }, [showAddModal, selectedListing]);

  // Fetch listings from API
  const loadListings = () => {
    setLoading(true);
    const domainParam = domain === 'All Domains' ? 'all' : domain;
    const url = `/api/internships?q=${encodeURIComponent(q)}&mode=${mode}&domain=${encodeURIComponent(domainParam)}&minScore=${minScore}&sort=${sort}&page=${page}&per=12`;

    fetch(url)
      .then((r) => r.json())
      .then((res) => {
        setData(res);
        if (res.suggestions) {
          setSuggestions(res.suggestions);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(loadListings, 200);
    return () => clearTimeout(t);
  }, [q, mode, domain, minScore, sort, page]);

  useEffect(() => {
    fetch('/api/auth')
      .then((r) => r.json())
      .then((x) => setUser(x.user))
      .catch(() => {});
  }, []);

  // Fetch search suggestions
  useEffect(() => {
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }
    fetch(`/api/internships?q=${encodeURIComponent(q)}&suggestions=1`)
      .then((r) => r.json())
      .then((res) => {
        if (res.suggestions) {
          setSuggestions(res.suggestions);
        }
      })
      .catch(() => {});
  }, [q]);

  // Close suggestions popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (!showSuggestions || !suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      if (activeSuggestionIdx >= 0 && activeSuggestionIdx < suggestions.length) {
        e.preventDefault();
        selectSuggestion(suggestions[activeSuggestionIdx].text);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const selectSuggestion = (text) => {
    setQ(text);
    setShowSuggestions(false);
    setPage(1);
  };

  // Submit new internship modal
  const handleCreateInternship = async (e) => {
    e.preventDefault();
    if (!newForm.title.trim() || !newForm.company.trim()) {
      alert('Please provide both internship title and company name.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/internships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add', ...newForm })
      });
      const resData = await res.json();
      setIsSubmitting(false);
      if (res.ok) {
        setShowAddModal(false);
        showToast('Internship published & added to listings!', '🚀');
        setPage(1);
        loadListings();
      } else {
        alert(resData.error || 'Failed to add internship.');
      }
    } catch (err) {
      setIsSubmitting(false);
      alert('Network error while saving internship.');
    }
  };

  // Highlight matching text
  const highlightMatch = (text, query) => {
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.substring(0, idx)}
        <span className="highlighted-match">{text.substring(idx, idx + query.length)}</span>
        {text.substring(idx + query.length)}
      </>
    );
  };

  // Dynamic Theme by Safety Score
  const getScoreTheme = (score = 50) => {
    if (score >= 75) return { color: '#059669', label: 'Safe & Verified', tag: 'High Trust' };
    if (score >= 55) return { color: '#D97706', label: 'Check Details', tag: 'Review' };
    if (score >= 35) return { color: '#EA580C', label: 'Caution Required', tag: 'Moderate' };
    return { color: '#E11D48', label: 'High Scam Risk', tag: 'Scam Risk' };
  };

  // Filter listings by saved tab if enabled
  const displayedListings = useMemo(() => {
    if (!data?.listings) return [];
    if (onlySaved) {
      return data.listings.filter((l) => savedIds.includes(l._id));
    }
    return data.listings;
  }, [data, onlySaved, savedIds]);

  return (
    <>
      {/* ── Floating Toast Notifications ── */}
      <div className="floating-toast-shelf">
        {toasts.map((toast) => (
          <div key={toast.id} className="floating-toast-item">
            <span style={{ fontSize: '1.1rem' }}>{toast.icon}</span>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* ── Hero Section ── */}
      <section className="board-hero animate-up">
        <div className="hero-pill-badge">
          <span className="pulse-dot" />
          <span>Real-Time Verified Opportunity Board</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 18 }}>
          <div>
            <h1 className="hero-title">Verified Internships</h1>
            <p className="muted" style={{ maxWidth: 660, fontSize: '0.98rem', lineHeight: 1.7 }}>
              Browse genuine career opportunities screened against fraudulent kits, registration fees, and non-existent company domains.
              Every listing is evaluated by our AI verification model for authentic mentorship and fair stipends.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              className="btn"
              onClick={() => setShowAddModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>+</span>
              <span>Post Internship</span>
            </button>

            <button
              className={`btn outline ${onlySaved ? 'active' : ''}`}
              onClick={() => setOnlySaved(!onlySaved)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                borderColor: onlySaved ? '#E11D48' : 'var(--glass-border)',
                color: onlySaved ? '#E11D48' : 'var(--ink)'
              }}
            >
              <IconHeart size={16} filled={onlySaved} />
              <span>Saved ({savedIds.length})</span>
            </button>
          </div>
        </div>

        {/* Live Metrics Tiles */}
        <div className="stats-banner">
          <div className="stat-tile">
            <div className="stat-icon" style={{ color: 'var(--brand-dk)' }}>
              <IconBuilding size={20} />
            </div>
            <div className="stat-numbers">
              <strong>{data?.stats?.total || 26}+</strong>
              <span>Active Roles</span>
            </div>
          </div>

          <div className="stat-tile">
            <div className="stat-icon" style={{ color: '#059669' }}>
              <IconShieldCheck size={20} color="#059669" />
            </div>
            <div className="stat-numbers">
              <strong>{data?.stats?.verifiedSafe || 22}</strong>
              <span>Scam-Screened</span>
            </div>
          </div>

          <div className="stat-tile">
            <div className="stat-icon" style={{ color: '#0D9488' }}>
              <IconGlobe size={20} />
            </div>
            <div className="stat-numbers">
              <strong>{data?.stats?.remoteCount || 8}</strong>
              <span>Remote / WFH</span>
            </div>
          </div>

          <div className="stat-tile">
            <div className="stat-icon" style={{ color: '#D97706' }}>
              <IconBanknote size={20} />
            </div>
            <div className="stat-numbers">
              <strong>100%</strong>
              <span>Stipend Tracked</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Interactive Search & Command Bar ── */}
      <div className="interactive-search-wrap animate-up" style={{ animationDelay: '.1s' }}>
        <div className="search-primary-row">
          {/* Search Box with Suggestions */}
          <div className="search-input-box" ref={searchContainerRef}>
            <span className="search-leading-icon">
              <IconSearch size={18} />
            </span>

            <input
              ref={searchInputRef}
              className="search-input-field"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setShowSuggestions(true);
                setPage(1);
                setActiveSuggestionIdx(-1);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder="Search by role, company, city, or skill (e.g. React, Zoho, Bengaluru)…"
            />

            <div className="search-trailing-actions">
              {q ? (
                <button
                  className="clear-search-icon-btn"
                  onClick={() => {
                    setQ('');
                    setShowSuggestions(false);
                    setPage(1);
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              ) : (
                <span className="kbd-badge" title="Press / to search">/</span>
              )}
            </div>

            {/* Suggestions Popover */}
            {showSuggestions && (
              <div className="suggestions-dropdown">
                <div className="suggestions-dropdown-header">
                  <span>{q.trim() ? `Matching Suggestions for "${q}"` : 'Popular Searches'}</span>
                  <span>Use ↑↓ and Enter</span>
                </div>

                {suggestions.length > 0 ? (
                  suggestions.map((item, idx) => (
                    <div
                      key={idx}
                      className={`suggestion-row ${idx === activeSuggestionIdx ? 'is-active' : ''}`}
                      onClick={() => selectSuggestion(item.text)}
                    >
                      <div className="suggestion-main">
                        <span className={`type-tag tag-${item.type}`}>
                          {item.type}
                        </span>
                        <span className="suggestion-label">
                          {highlightMatch(item.text, q)}
                        </span>
                      </div>
                      {item.count && (
                        <span style={{ fontSize: '0.74rem', color: 'var(--ink-3)' }}>
                          {item.count} opening{item.count > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div style={{ padding: '12px 18px', fontSize: '0.84rem', color: 'var(--ink-3)' }}>
                    {q ? 'No direct keyword matches found. Press enter to search all text.' : 'Type to see matching suggestions.'}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Work Mode Segmented Filter */}
          <div className="mode-segmented-control">
            {[
              { key: 'all', label: 'All Modes' },
              { key: 'Remote', label: 'Remote', icon: <IconGlobe size={14} /> },
              { key: 'Hybrid', label: 'Hybrid', icon: <IconGitBranch size={14} /> },
              { key: 'On-site', label: 'On-site', icon: <IconBuilding size={14} /> }
            ].map((m) => (
              <button
                key={m.key}
                className={`mode-pill-btn ${mode === m.key ? 'active' : ''}`}
                onClick={() => {
                  setMode(m.key);
                  setPage(1);
                }}
              >
                {m.icon}
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Trending Tags Strip */}
        <div className="fast-filter-strip">
          <span className="fast-filter-label">Trending:</span>
          {FAST_TAGS.map((tag) => (
            <button
              key={tag}
              className="fast-filter-pill"
              onClick={() => {
                if (tag === 'Remote') {
                  setMode('Remote');
                } else if (tag === '₹25,000+') {
                  setSort('stipend_desc');
                } else {
                  setQ(tag);
                }
                setPage(1);
              }}
            >
              <span>{tag}</span>
            </button>
          ))}
        </div>

        {/* Secondary Filter & Sort Toolbar */}
        <div className="search-secondary-row">
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {/* Domain Dropdown */}
            <select
              className="custom-select-box"
              value={domain}
              onChange={(e) => {
                setDomain(e.target.value);
                setPage(1);
              }}
            >
              {DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            {/* Safety Score Filter */}
            <select
              className="custom-select-box"
              value={minScore}
              onChange={(e) => {
                setMinScore(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={0}>🛡️ All Safety Levels</option>
              <option value={75}>✓ Safe & Verified (75+)</option>
              <option value={85}>⭐ Top Rated (85+)</option>
            </select>

            {/* Sort Dropdown */}
            <select
              className="custom-select-box"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="recent">⏱️ Newest Posted</option>
              <option value="score_desc">🛡️ Highest Safety Score</option>
              <option value="stipend_desc">💰 Highest Stipend</option>
              <option value="company_asc">🏢 Company (A–Z)</option>
            </select>
          </div>

          {/* View Mode Switcher */}
          <div style={{
            display: 'flex',
            background: 'rgba(24, 21, 18, 0.05)',
            border: '1px solid rgba(24, 21, 18, 0.09)',
            borderRadius: 999,
            padding: 4
          }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                background: viewMode === 'grid' ? 'var(--brand-grd)' : 'transparent',
                color: viewMode === 'grid' ? '#fff' : 'var(--ink-2)',
                border: 'none',
                padding: '5px 14px',
                borderRadius: 999,
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 700,
                transition: 'all 0.2s'
              }}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                background: viewMode === 'list' ? 'var(--brand-grd)' : 'transparent',
                color: viewMode === 'list' ? '#fff' : 'var(--ink-2)',
                border: 'none',
                padding: '5px 14px',
                borderRadius: 999,
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 700,
                transition: 'all 0.2s'
              }}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* ── Internship Listings with Spotlight Effect ── */}
      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '64px 0' }}>
          <div style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: '3px solid rgba(0, 255, 163, 0.2)',
            borderTopColor: 'var(--brand)',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }} />
          <p className="muted">Scanning and validating live openings…</p>
        </div>
      ) : displayedListings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '54px 24px', borderRadius: 20 }}>
          <div style={{ fontSize: '2.8rem', marginBottom: 12 }}>🔍</div>
          <h3 style={{ marginBottom: 6, fontSize: '1.25rem' }}>No opportunities found</h3>
          <p className="muted" style={{ maxWidth: 460, margin: '0 auto 20px', fontSize: '0.92rem' }}>
            {onlySaved
              ? 'You have not saved any opportunities yet. Click the heart icon on any card to bookmark it.'
              : 'No internships match your current search and filters. Try clearing your search keyword or switching modes.'}
          </p>
          <button
            className="btn"
            onClick={() => {
              setQ('');
              setMode('all');
              setDomain('All Domains');
              setMinScore(0);
              setOnlySaved(false);
              setPage(1);
            }}
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'cards-container-grid animate-in' : 'cards-container-list animate-in'}>
          {displayedListings.map((item) => {
            const scoreTheme = getScoreTheme(item.score);
            const isSaved = savedIds.includes(item._id);
            // Circle circumference for r=25 is 2 * PI * 25 = 157.08
            const dashOffset = 157.08 - (item.score / 100) * 157.08;

            return (
              <article
                key={item._id}
                className="spotlight-card"
                onMouseMove={handleCardMouseMove}
                onClick={() => {
                  setSelectedListing(item);
                  setDetailsTab('overview');
                }}
              >
                <div className="card-content-layer">
                  {/* Top Brand Header */}
                  <div className="card-brand-header">
                    <div className="brand-badge-info">
                      <div className="brand-avatar-box">
                        {item.company ? item.company.charAt(0).toUpperCase() : '💼'}
                      </div>
                      <div className="brand-meta">
                        <div className="brand-company-line">
                          <span>{item.company}</span>
                          {item.score >= 70 && (
                            <IconShieldCheck size={15} color="#059669" />
                          )}
                        </div>
                        <h3>{item.title}</h3>
                      </div>
                    </div>

                    {/* Animated Circular Trust Score Meter */}
                    <div
                      className="trust-ring-wrap"
                      style={{ '--gauge-color': scoreTheme.color }}
                      title={`Safety Score: ${item.score}/100 (${scoreTheme.label})`}
                    >
                      <svg className="trust-ring-svg" viewBox="0 0 60 60">
                        <circle className="trust-ring-track" cx="30" cy="30" r="25" />
                        <circle
                          className="trust-ring-fill"
                          cx="30"
                          cy="30"
                          r="25"
                          strokeDasharray="157.08"
                          strokeDashoffset={dashOffset}
                        />
                      </svg>
                      <div className="trust-ring-text">
                        <span className="trust-ring-val">{item.score}</span>
                        <span className="trust-ring-sub">Trust</span>
                      </div>
                    </div>
                  </div>

                  {/* Metadata Chips: Location, Mode, Stipend, Duration */}
                  <div className="metric-chips-row">
                    {item.domain && (
                      <span className="metric-chip domain-tag">{item.domain}</span>
                    )}

                    <span className="metric-chip">
                      {item.mode === 'Remote' ? <IconGlobe size={13} /> : item.mode === 'Hybrid' ? <IconGitBranch size={13} /> : <IconBuilding size={13} />}
                      <span>{item.mode}</span>
                    </span>

                    <span className="metric-chip">
                      <IconPin size={13} />
                      <span>{item.location || 'Remote'}</span>
                    </span>

                    <span className="metric-chip stipend-glow">
                      <IconBanknote size={13} />
                      <span>{item.stipend || 'Competitive'}</span>
                    </span>

                    <span className="metric-chip">
                      <IconClock size={13} />
                      <span>{item.duration || '3 months'}</span>
                    </span>
                  </div>

                  {/* Job Synopsis */}
                  <p className="card-synopsis">
                    {item.description || 'Structured internship opportunity with learning milestones and mentorship.'}
                  </p>

                  {/* Tech stack pills */}
                  {Array.isArray(item.skills) && item.skills.length > 0 && (
                    <div className="tech-tags-group">
                      {item.skills.slice(0, 4).map((skill, sIdx) => (
                        <span key={sIdx} className="tech-pill">
                          #{skill}
                        </span>
                      ))}
                      {item.skills.length > 4 && (
                        <span className="tech-pill" style={{ color: 'var(--brand-lt)' }}>
                          +{item.skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Action Bottom Bar */}
                <div className="card-bottom-bar" onClick={(e) => e.stopPropagation()}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      className={`interactive-icon-btn ${isSaved ? 'is-saved' : ''}`}
                      onClick={(e) => toggleSave(item._id, item.title, e)}
                      title={isSaved ? 'Remove from Saved' : 'Save to Shortlist'}
                    >
                      <IconHeart size={16} filled={isSaved} />
                    </button>

                    <button
                      className="interactive-icon-btn"
                      onClick={(e) => copyShareLink(item.applyUrl, item.title, e)}
                      title="Copy Application Link"
                    >
                      <IconShare size={15} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button
                      className="btn sm outline"
                      onClick={() => {
                        setSelectedListing(item);
                        setDetailsTab('overview');
                      }}
                      style={{ fontSize: '0.82rem', padding: '6px 14px' }}
                    >
                      View Specs
                    </button>

                    {item.applyUrl ? (
                      <a
                        href={item.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn sm"
                        style={{
                          fontSize: '0.82rem',
                          padding: '7px 16px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6
                        }}
                      >
                        <span>Apply</span>
                        <span style={{ fontSize: '0.95rem' }}>↗</span>
                      </a>
                    ) : (
                      <button
                        className="btn sm"
                        onClick={() => {
                          setSelectedListing(item);
                          setDetailsTab('overview');
                        }}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ── Pagination ── */}
      {data && data.pages > 1 && !onlySaved && (
        <div className="pager animate-in" style={{ marginTop: 36 }}>
          <button className="chip" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            ← Previous
          </button>
          <span style={{ color: 'var(--ink-2)', fontSize: '0.9rem' }}>
            Page <strong>{page}</strong> of <strong>{data.pages}</strong> ({data.total} total roles)
          </span>
          <button className="chip" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Next →
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 1: Interactive Job Details & Verification Inspector
         ══════════════════════════════════════════════════════════════ */}
      {selectedListing && (
        <div className="interactive-modal-overlay" onClick={() => setSelectedListing(null)}>
          <div className="interactive-modal-body" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="brand-avatar-box" style={{ width: 50, height: 50, fontSize: '1.35rem' }}>
                  {selectedListing.company?.charAt(0) || '💼'}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', margin: 0 }}>
                    {selectedListing.title}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3 }}>
                    <span style={{ color: 'var(--brand-dk)', fontWeight: 700, fontSize: '0.94rem' }}>
                      {selectedListing.company}
                    </span>
                    {selectedListing.score >= 70 && (
                      <span style={{ color: '#059669', fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <IconShieldCheck size={14} color="#059669" />
                        <span>Verified Genuine</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedListing(null)}
                style={{
                  background: 'rgba(24, 21, 18, 0.06)',
                  border: '1px solid rgba(24, 21, 18, 0.12)',
                  color: 'var(--ink)',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 700
                }}
              >
                ✕
              </button>
            </div>

            {/* Quick Metrics Bar in Modal */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 10,
              background: 'rgba(24, 21, 18, 0.035)',
              border: '1px solid rgba(24, 21, 18, 0.08)',
              borderRadius: 14,
              padding: '12px 14px',
              marginBottom: 20
            }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Stipend</span>
                <strong style={{ fontSize: '0.92rem', color: '#059669' }}>{selectedListing.stipend || 'Competitive'}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Mode</span>
                <strong style={{ fontSize: '0.92rem', color: 'var(--ink)' }}>{selectedListing.mode}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Location</span>
                <strong style={{ fontSize: '0.92rem', color: 'var(--ink)' }}>{selectedListing.location || 'Remote'}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>Duration</span>
                <strong style={{ fontSize: '0.92rem', color: 'var(--ink)' }}>{selectedListing.duration || '3 months'}</strong>
              </div>
            </div>

            {/* Interactive Tabs */}
            <div style={{
              display: 'flex',
              gap: 6,
              borderBottom: '1px solid rgba(24, 21, 18, 0.1)',
              marginBottom: 18
            }}>
              {[
                { key: 'overview', label: 'Role & Deliverables' },
                { key: 'signals', label: 'Safety Evaluation & AI Signals' },
                { key: 'company', label: 'Company Credentials' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setDetailsTab(tab.key)}
                  className={`modal-tab-btn ${detailsTab === tab.key ? 'active' : ''}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Overview */}
            {detailsTab === 'overview' && (
              <div className="modal-tab-panel">
                <h4 style={{ fontSize: '0.92rem', color: 'var(--ink)', marginBottom: 8 }}>Work Scope & Learning Objectives</h4>
                <div style={{
                  fontSize: '0.92rem',
                  lineHeight: 1.7,
                  color: 'var(--ink-2)',
                  background: 'rgba(24, 21, 18, 0.03)',
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid rgba(24, 21, 18, 0.07)',
                  marginBottom: 18
                }}>
                  {selectedListing.description}
                </div>

                {Array.isArray(selectedListing.skills) && selectedListing.skills.length > 0 && (
                  <div style={{ marginBottom: 18 }}>
                    <h4 style={{ fontSize: '0.88rem', color: 'var(--ink)', marginBottom: 8 }}>Preferred Skills</h4>
                    <div className="tech-tags-group">
                      {selectedListing.skills.map((s, idx) => (
                        <span key={idx} className="tech-pill" style={{ padding: '5px 12px', fontSize: '0.82rem' }}>
                          #{s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Safety Signals */}
            {detailsTab === 'signals' && (
              <div className="modal-tab-panel">
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'rgba(24, 21, 18, 0.035)',
                  border: '1px solid rgba(24, 21, 18, 0.08)',
                  borderRadius: 12,
                  padding: '14px 18px',
                  marginBottom: 16
                }}>
                  <div>
                    <span style={{ fontSize: '0.74rem', color: 'var(--ink-3)', textTransform: 'uppercase', fontWeight: 700 }}>Evaluation Score</span>
                    <strong style={{ display: 'block', fontSize: '1.4rem', color: getScoreTheme(selectedListing.score).color }}>
                      {selectedListing.score} / 100
                    </strong>
                  </div>
                  <div style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    background: `${getScoreTheme(selectedListing.score).color}18`,
                    color: getScoreTheme(selectedListing.score).color,
                    fontWeight: 700,
                    fontSize: '0.82rem'
                  }}>
                    {getScoreTheme(selectedListing.score).label}
                  </div>
                </div>

                <h4 style={{ fontSize: '0.88rem', color: 'var(--ink)', marginBottom: 8 }}>Detected Safety Signals</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {Array.isArray(selectedListing.signals) && selectedListing.signals.length > 0 ? (
                    selectedListing.signals.map((sig, sIdx) => (
                      <div
                        key={sIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: 10,
                          background: sig.type === 'good' ? 'rgba(5, 150, 105, 0.08)' : 'rgba(225, 29, 72, 0.08)',
                          border: `1px solid ${sig.type === 'good' ? 'rgba(5, 150, 105, 0.22)' : 'rgba(225, 29, 72, 0.22)'}`
                        }}
                      >
                        <div>
                          <b style={{ color: sig.type === 'good' ? '#047857' : '#BE123C', fontSize: '0.88rem' }}>
                            {sig.type === 'good' ? '✓ ' : '⚠️ '}
                            {sig.label}
                          </b>
                          {sig.detail && (
                            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--ink-2)' }}>{sig.detail}</p>
                          )}
                        </div>
                        <span style={{
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          fontFamily: 'var(--mono)',
                          color: sig.type === 'good' ? '#047857' : '#BE123C'
                        }}>
                          {sig.weight > 0 ? `+${sig.weight}` : sig.weight}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="muted">No negative scam indicators found in offer text.</p>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Company */}
            {detailsTab === 'company' && (
              <div className="modal-tab-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: 14, background: 'rgba(24, 21, 18, 0.03)', borderRadius: 10, border: '1px solid rgba(24, 21, 18, 0.08)' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--ink-3)', textTransform: 'uppercase', fontWeight: 700 }}>Corporate Registration (CIN)</span>
                  <p style={{ margin: '3px 0 0', fontSize: '0.94rem', color: 'var(--ink)', fontFamily: 'var(--mono)' }}>
                    {selectedListing.cin || 'CIN not provided (Check MCA Portal)'}
                  </p>
                </div>

                <div style={{ padding: 14, background: 'rgba(24, 21, 18, 0.03)', borderRadius: 10, border: '1px solid rgba(24, 21, 18, 0.08)' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--ink-3)', textTransform: 'uppercase', fontWeight: 700 }}>Official Website</span>
                  <p style={{ margin: '3px 0 0', fontSize: '0.94rem', color: 'var(--brand-dk)' }}>
                    {selectedListing.website ? (
                      <a href={`https://${selectedListing.website.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer">
                        {selectedListing.website} ↗
                      </a>
                    ) : (
                      'None'
                    )}
                  </p>
                </div>

                <div style={{ padding: 14, background: 'rgba(24, 21, 18, 0.03)', borderRadius: 10, border: '1px solid rgba(24, 21, 18, 0.08)' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--ink-3)', textTransform: 'uppercase', fontWeight: 700 }}>Contact Email</span>
                  <p style={{ margin: '3px 0 0', fontSize: '0.94rem', color: 'var(--ink)' }}>
                    {selectedListing.email || 'None specified'}
                  </p>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 24,
              paddingTop: 18,
              borderTop: '1px solid rgba(24, 21, 18, 0.09)'
            }}>
              <button
                className={`btn outline ${savedIds.includes(selectedListing._id) ? 'active' : ''}`}
                onClick={(e) => toggleSave(selectedListing._id, selectedListing.title, e)}
                style={{ display: 'flex', alignItems: 'center', gap: 7 }}
              >
                <IconHeart size={16} filled={savedIds.includes(selectedListing._id)} />
                <span>{savedIds.includes(selectedListing._id) ? 'Saved' : 'Save to Shortlist'}</span>
              </button>

              <div style={{ display: 'flex', gap: 10 }}>
                {selectedListing.score < 55 && (
                  <Link
                    href={`/report?company=${encodeURIComponent(selectedListing.company)}`}
                    className="btn danger"
                    style={{ margin: 0, padding: '9px 18px' }}
                  >
                    Report Suspicious
                  </Link>
                )}
                {selectedListing.applyUrl && (
                  <a
                    href={selectedListing.applyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn"
                    style={{ padding: '9px 22px' }}
                  >
                    Apply on Official Portal ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          MODAL 2: Interactive Post Internship Modal
         ══════════════════════════════════════════════════════════════ */}
      {showAddModal && (
        <div className="interactive-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="interactive-modal-body" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', margin: 0, color: 'var(--ink)' }}>Post an Internship</h2>
                <p className="muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
                  List an opening. The live fraud prevention engine validates the details as you type.
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: 'rgba(24, 21, 18, 0.06)',
                  border: '1px solid rgba(24, 21, 18, 0.12)',
                  color: 'var(--ink)',
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>

            {/* Live Interactive Trust Meter */}
            <div style={{
              background: 'rgba(24, 21, 18, 0.035)',
              border: '1px solid rgba(24, 21, 18, 0.09)',
              borderRadius: 14,
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 18
            }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--ink-3)', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                  Live Safety Score Preview
                </span>
                <strong style={{ fontSize: '1.25rem', color: getScoreTheme(liveFormAnalysis.score).color }}>
                  {liveFormAnalysis.score}/100 — {getScoreTheme(liveFormAnalysis.score).label}
                </strong>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#059669', fontWeight: 700 }}>
                {liveFormAnalysis.signals.filter((s) => s.type === 'good').length} positive indicator(s)
              </div>
            </div>

            <form onSubmit={handleCreateInternship}>
              <div className="two">
                <label>
                  Role Title *
                  <input
                    required
                    value={newForm.title}
                    onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
                    placeholder="e.g. AI Research Intern"
                  />
                </label>
                <label>
                  Company Name *
                  <input
                    required
                    value={newForm.company}
                    onChange={(e) => setNewForm({ ...newForm, company: e.target.value })}
                    placeholder="e.g. Infosys Springboard"
                  />
                </label>
              </div>

              <div className="two">
                <label>
                  Domain
                  <select
                    value={newForm.domain}
                    onChange={(e) => setNewForm({ ...newForm, domain: e.target.value })}
                  >
                    {DOMAINS.filter((d) => d !== 'All Domains').map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Work Mode
                  <select
                    value={newForm.mode}
                    onChange={(e) => setNewForm({ ...newForm, mode: e.target.value })}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="On-site">On-site</option>
                  </select>
                </label>
              </div>

              <div className="two">
                <label>
                  Location / City
                  <input
                    value={newForm.location}
                    onChange={(e) => setNewForm({ ...newForm, location: e.target.value })}
                    placeholder="e.g. Bengaluru"
                  />
                </label>
                <label>
                  Monthly Stipend
                  <input
                    value={newForm.stipend}
                    onChange={(e) => setNewForm({ ...newForm, stipend: e.target.value })}
                    placeholder="e.g. ₹20,000/month"
                  />
                </label>
              </div>

              <div className="two">
                <label>
                  Duration
                  <input
                    value={newForm.duration}
                    onChange={(e) => setNewForm({ ...newForm, duration: e.target.value })}
                    placeholder="e.g. 6 months"
                  />
                </label>
                <label>
                  Company Website
                  <input
                    value={newForm.website}
                    onChange={(e) => setNewForm({ ...newForm, website: e.target.value })}
                    placeholder="e.g. infosys.com"
                  />
                </label>
              </div>

              <div className="two">
                <label>
                  Apply URL
                  <input
                    value={newForm.applyUrl}
                    onChange={(e) => setNewForm({ ...newForm, applyUrl: e.target.value })}
                    placeholder="https://company.com/careers"
                  />
                </label>
                <label>
                  Recruiter Contact Email
                  <input
                    type="email"
                    value={newForm.email}
                    onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                    placeholder="campus@company.com"
                  />
                </label>
              </div>

              <label>
                Corporate Registration (CIN)
                <input
                  value={newForm.cin}
                  onChange={(e) => setNewForm({ ...newForm, cin: e.target.value })}
                  placeholder="e.g. U72200KA2015PTC123456"
                />
              </label>

              <label>
                Skills (comma separated)
                <input
                  value={newForm.skills}
                  onChange={(e) => setNewForm({ ...newForm, skills: e.target.value })}
                  placeholder="e.g. PyTorch, Python, HuggingFace"
                />
              </label>

              <label>
                Description & Learning Deliverables *
                <textarea
                  rows={4}
                  required
                  value={newForm.description}
                  onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                  placeholder="Outline the responsibilities, mentor guidance, and learning outcomes."
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 20 }}>
                <button
                  type="button"
                  className="btn outline"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Publishing…' : '🚀 Publish Opportunity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
