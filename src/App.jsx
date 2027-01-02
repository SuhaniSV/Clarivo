import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { CLARIVO_MODULES, getModuleLiveStatus } from './data/clarivoModules.ts';
import SignpostScene from './components/SignpostScene.tsx';
import FlippedModuleCard from './components/FlippedModuleCard.tsx';
import AnimatedBackground, { ATMOSPHERE_PALETTES } from './components/AnimatedBackground.tsx';


const STORAGE_KEY = 'clarivo_platform_v1';
const SETTINGS_KEY = 'clarivo_settings_v1';
const AUTH_KEY = 'clarivo_auth_v1';
const API_BASE = 'https://clarivo-ly2n.onrender.com';

const WORKSPACES = CLARIVO_MODULES;

const THEMES = {
  midnight: { id: 'midnight', name: 'Midnight Neon', bg: '#050817', accent: '#a78bfa', secondary: '#818cf8', mode: 'dark', palette: 'violetPulse' },
  dark: { id: 'dark', name: 'Premium Dark', bg: '#09090b', accent: '#f4d28b', secondary: '#a1a1aa', mode: 'dark', palette: 'cyanGold' },
  light: { id: 'light', name: 'Light Minimal', bg: '#f1f5f9', accent: '#0f766e', secondary: '#0284c7', mode: 'light', palette: 'cyanGold' },
  teal: { id: 'teal', name: 'Ocean Teal', bg: '#041217', accent: '#2dd4bf', secondary: '#38bdf8', mode: 'dark', palette: 'emeraldNeon' },
  graphite: { id: 'graphite', name: 'Graphite', bg: '#111318', accent: '#cbd5e1', secondary: '#94a3b8', mode: 'dark', palette: 'cyanGold' },
  aurora: { id: 'aurora', name: 'Aurora', bg: '#060918', accent: '#a78bfa', secondary: '#2dd4bf', mode: 'dark', palette: 'violetPulse' },
};

const SETTINGS_SECTIONS = [
  { id: 'profile', label: 'My Profile' },
  { id: 'account', label: 'Account Settings' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'ai-prefs', label: 'AI Preferences' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'archived', label: 'Archived Items' },
  { id: 'help', label: 'Help & Support' },
  { id: 'about', label: 'About CLARIVO' },
];

const DEFAULT_SETTINGS = {
  profile: { fullName: 'Aarav Sharma', username: 'aarav_pm', email: 'aarav@clarivo.app' },
  appearance: { themeId: 'midnight', bgColor: '', motionPalette: 'violetPulse' },
};

const BRIEF_SECTION_KEYS = [
  'Project Overview', 'Objectives', 'Target Audience', 'User Roles',
  'Functional Requirements', 'Non-functional Requirements', 'Technical Requirements',
  'Scope', 'Deliverables', 'Timeline', 'Responsibilities',
  'Acceptance Criteria', 'Risks and Assumptions', 'Open Questions',
];

const VAGUE_WORDS = ['asap', 'modern', 'fast', 'flexible', 'scalable', 'simple', 'easy', 'intuitive', 'seamless', 'user-friendly', 'robust', 'soon', 'tbd'];

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function nowISO() {
  return new Date().toISOString();
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return String(iso);
  }
}

const INITIAL_STATE = {
  project: { id: 'PRJ-2027-01', name: 'Aurelia Commerce Portal (Demo)', version: '1.2', updatedAt: nowISO(), clientName: 'Elena Vance', clientEmail: 'elena@aurelia-retail.example' },
  rawRequestText: `We need a modern public e-commerce website where anyone can browse our luxury homeware catalog and buy products ASAP. Customers should be able to filter by material, add items to a persistent cart, and checkout with Stripe or Apple Pay. Note: Every visitor must log in to see wholesale prices and complete orders. Target launch is ideally within 8 weeks, though budget and hosting provider are still TBD.`,
  requirements: [
    { id: 'REQ-001', title: 'Public Product Catalog & Filtering', description: 'Allow visitors to browse homeware products and filter by material.', category: 'Functional', priority: 'Critical', status: 'Confirmed', scope: 'Included' },
    { id: 'REQ-002', title: 'Shopping Cart & Stripe Checkout', description: 'Persistent cart with Stripe credit cards and express wallets.', category: 'Functional', priority: 'Critical', status: 'Confirmed', scope: 'Included' },
    { id: 'REQ-003', title: 'Mandatory Login for Price Visibility', description: 'Require authentication before displaying wholesale pricing.', category: 'Business', priority: 'High', status: 'Unclear', scope: 'Undecided' },
    { id: 'REQ-004', title: 'Admin Inventory Dashboard', description: 'Back-office panel for staff to manage products and stock.', category: 'Functional', priority: 'Medium', status: 'Unclear', scope: 'Included' },
    { id: 'REQ-005', title: 'Hosting Provider & Budget Cap', description: 'Define production cloud infrastructure and approved budget.', category: 'Technical', priority: 'Critical', status: 'Missing', scope: 'Undecided' },
    { id: 'REQ-006', title: 'Native iOS/Android Apps', description: 'Deferred to Phase 2.', category: 'Technical', priority: 'Low', status: 'Confirmed', scope: 'Excluded' },
  ],
  questions: [
    { id: 'Q-001', text: 'Should retail prices be visible publicly while wholesale prices require login?', priority: 'Critical', status: 'Pending' },
    { id: 'Q-002', text: 'Which cloud hosting provider (Vercel, AWS, GCP) do you prefer?', priority: 'Critical', status: 'Pending' },
  ],
  messages: [
    { id: 'MSG-001', sender: 'Client (Elena Vance)', text: 'We are aiming for an 8-week launch window.', timestamp: nowISO() },
  ],
  briefSections: {
    'Project Overview': 'Aurelia Commerce Portal is a web-based luxury homeware e-commerce platform.',
    'Objectives': 'Launch a high-converting storefront within 8 weeks.',
    'Scope': 'Included: Catalog, Cart, Checkout. Excluded: Native mobile apps.',
  },
  tasks: [
    { id: 'TSK-001', title: 'Design & Build Product Catalog Grid', status: 'In Progress' },
    { id: 'TSK-002', title: 'Integrate Stripe & Apple Pay Checkout', status: 'Not Started' },
    { id: 'TSK-003', title: 'Admin Order & Inventory Table', status: 'Review' },
  ],
  auditLog: [
    { id: 'LOG-1', workspace: 'SYSTEM', action: 'Initialized Aurelia Commerce Portal (PRJ-2027-01)', timestamp: nowISO() },
  ],
};

function runHeuristicAnalysis(text) {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 6);
  const lower = text.toLowerCase();
  const objectives = sentences.filter((s) => /\b(need|want|aim|goal|launch|build|create)\b/i.test(s));
  const features = sentences.filter((s) => /\b(catalog|filter|cart|checkout|stripe|pay|dashboard|admin|login)\b/i.test(s));
  const vagueHits = [];
  sentences.forEach((s) => VAGUE_WORDS.forEach((w) => {
    if (new RegExp(`\\b${w}\\b`, 'i').test(s)) vagueHits.push({ word: w, quote: s });
  }));
  const contradictions = [];
  if (/\b(public|anyone)\b/i.test(lower) && /\b(must log in|mandatory login)\b/i.test(lower)) {
    contradictions.push({ title: 'Public Access vs. Mandatory Login' });
  }
  return { sentenceCount: sentences.length, objectives, features, vagueHits, contradictions };
}

function playCardHoverSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(260, now);
    oscillator.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.24);
    window.setTimeout(() => context.close().catch(() => {}), 400);
  } catch {}
}

function playWorkspaceFlipSound(delaySeconds = 1.05) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const start = context.currentTime + delaySeconds;
    const duration = 0.88;
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, start);
    master.gain.linearRampToValueAtTime(0.095, start + 0.12);
    master.gain.setValueAtTime(0.095, start + 0.72);
    master.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    master.connect(context.destination);

    // Continuous airy mechanical sweep for the full card rotation.
    const noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const noise = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = (Math.random() * 2 - 1) * 0.72;
    const sweep = context.createBufferSource();
    sweep.buffer = noiseBuffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.65;
    filter.frequency.setValueAtTime(380, start);
    filter.frequency.linearRampToValueAtTime(1250, start + 0.48);
    filter.frequency.linearRampToValueAtTime(720, start + duration);
    const noiseGain = context.createGain();
    noiseGain.gain.setValueAtTime(0.0001, start);
    noiseGain.gain.linearRampToValueAtTime(0.82, start + 0.12);
    noiseGain.gain.setValueAtTime(0.82, start + 0.72);
    noiseGain.gain.linearRampToValueAtTime(0.0001, start + duration);
    sweep.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);
    sweep.start(start);
    sweep.stop(start + duration);

    // Low, smooth tonal layer underneath the whoosh.
    const tone = context.createOscillator();
    const toneGain = context.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(105, start);
    tone.frequency.linearRampToValueAtTime(185, start + 0.5);
    tone.frequency.linearRampToValueAtTime(125, start + duration);
    toneGain.gain.setValueAtTime(0.0001, start);
    toneGain.gain.linearRampToValueAtTime(0.12, start + 0.14);
    toneGain.gain.setValueAtTime(0.12, start + 0.72);
    toneGain.gain.linearRampToValueAtTime(0.0001, start + duration);
    tone.connect(toneGain);
    toneGain.connect(master);
    tone.start(start);
    tone.stop(start + duration);

    context.resume().catch(() => {});
    window.setTimeout(() => context.close().catch(() => {}), Math.ceil((delaySeconds + duration + 0.35) * 1000));
  } catch {
    // Audio is an enhancement; never interrupt workspace navigation.
  }
}

function Icon({ name, className = 'w-4 h-4' }) {
  const paths = {
    arrowLeft: <path d="M19 12H5M12 19l-7-7 7-7" />,
    save: <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8" />,
    chevronDown: <path d="M6 9l6 6 6-6" />,
    close: <path d="M18 6L6 18M6 6l12 12" />,
    logout: <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />,
  };
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.close}
    </svg>
  );
}

function ProfileSettingsModal({ section, setSection, settings, setSettings, onClose, showToast, onRequestLogout }) {
  const activeTheme = THEMES[settings.appearance.themeId] || THEMES.midnight;
  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[84vh] rounded-3xl border border-amber-300/30 bg-[#080b09] text-[#f3f0df] shadow-[0_24px_90px_rgba(0,0,0,.72),0_0_34px_rgba(214,174,74,.12)] overflow-hidden flex flex-col"
      >
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
          <div className="font-bold text-sm tracking-wide">Profile &amp; Settings</div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10"><Icon name="close" className="w-4 h-4" /></button>
        </div>
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <aside className="w-44 sm:w-52 border-r border-white/10 p-2.5 space-y-1 overflow-y-auto shrink-0">
            {SETTINGS_SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs transition ${section === s.id ? 'bg-white/15 text-white font-semibold' : 'text-slate-300 hover:bg-white/5'}`}
              >
                {s.label}
              </button>
            ))}
            <button
              onClick={onRequestLogout}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 mt-2"
            >
              Log Out
            </button>
          </aside>
          <div className="flex-1 p-5 overflow-y-auto text-xs space-y-4">
            {section === 'profile' && (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-2xl border border-amber-300/30 bg-gradient-to-br from-[#263326] via-[#17231d] to-[#0b100e] p-5 shadow-[0_0_30px_rgba(206,174,88,.13)]">
                  <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full border border-violet-300/15" />
                  <div className="pointer-events-none absolute -right-2 -top-6 h-24 w-24 rounded-full border border-fuchsia-300/15" />
                  <div className="relative flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-amber-200/60 bg-gradient-to-br from-[#d7c98c] to-[#788b56] text-2xl font-extrabold text-[#172018] shadow-[0_0_25px_rgba(214,174,74,.3)]">{settings.profile.fullName.slice(0, 1).toUpperCase()}</div>
                    <div className="min-w-0">
                      <div className="clarivo-mono text-[9px] text-[#d9c98f]/80">ACCOUNT IDENTITY</div>
                      <h3 className="mt-1 truncate text-lg font-bold text-white">My Profile</h3>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">Manage your Clarivo identity</p>
                    </div>
                  </div>
                  <div className="relative mt-4 flex items-center gap-2 text-[10px] text-[#e5d49b]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_rgba(110,231,183,.8)]" /> Local session active</div>
                </div>
                <label className="block space-y-1">
                  <span className="text-slate-400">Full Name</span>
                  <input
                    value={settings.profile.fullName}
                    readOnly
                    aria-readonly="true"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-amber-200/20 text-slate-300 cursor-not-allowed"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Email</span>
                  <input
                    value={settings.profile.email}
                    readOnly
                    aria-readonly="true"
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-amber-200/20 text-slate-300 cursor-not-allowed"
                  />
                </label>
              </div>
            )}
            {section === 'appearance' && (
              <div className="space-y-3">
                <h3 className="text-base font-bold text-white">Appearance Themes</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {Object.values(THEMES).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSettings((p) => ({ ...p, appearance: { ...p.appearance, themeId: t.id, bgColor: '', motionPalette: t.palette } }));
                        showToast(`Applied ${t.name} theme`);
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition ${settings.appearance.themeId === t.id ? 'border-amber-300/70 bg-amber-300/10' : 'border-white/10 bg-black/25 hover:bg-white/5'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white">{t.name}</span>
                        <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.accent }} />
                      </div>
                      <div className="h-6 rounded-lg border border-white/10" style={{ backgroundColor: t.bg }} />
                    </button>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  <div>
                    <h4 className="clarivo-display text-sm text-white">Atmosphere palette</h4>
                    <p className="mt-1 text-[11px] text-slate-400">Choose the accent energy used by the animated backdrop and quick-jump HUD.</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {Object.entries(ATMOSPHERE_PALETTES).map(([id, palette]) => {
                      const selected = (settings.appearance.motionPalette || 'cyanGold') === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setSettings((p) => ({ ...p, appearance: { ...p.appearance, motionPalette: id } }));
                            showToast(`Applied ${palette.label} atmosphere`);
                          }}
                          className={`rounded-2xl border p-3 text-left transition duration-300 hover:-translate-y-0.5 ${selected ? 'border-white/35 bg-white/[0.10]' : 'border-white/10 bg-black/25 hover:bg-white/[0.05]'}`}
                        >
                          <div className="flex items-center gap-1.5">
                            {palette.ribbonColors.map((color) => (
                              <span key={color} className="h-3.5 w-3.5 rounded-full border border-white/20" style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}55` }} />
                            ))}
                          </div>
                          <div className="mt-2 text-[11px] font-semibold text-white">{palette.label}</div>
                          <div className="mt-1 font-mono text-[9px] tracking-wider text-slate-500">{selected ? 'ACTIVE PALETTE' : 'SELECT PALETTE'}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
            {section === 'about' && (
              <div className="space-y-2">
                <h3 className="text-base font-bold text-white">About CLARIVO</h3>
                <p className="text-slate-300">Turn Unclear Ideas Into Clear Project Briefs.</p>
                <p className="font-mono text-slate-400">Local Interactive Workspace • Browser Storage Persistence</p>
              </div>
            )}
            {section !== 'profile' && section !== 'appearance' && section !== 'about' && (
              <div className="space-y-2">
                <h3 className="text-base font-bold text-white capitalize">{section.replace('-', ' ')}</h3>
                <p className="text-slate-300">Preferences for <strong>{section}</strong> are saved automatically in your browser.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* LOGIN & SIGN-UP PAGE                                                       */
/* -------------------------------------------------------------------------- */
function LoginPage({ theme, paletteId = 'cyanGold', onAuthSuccess, defaultEmail }) {
  const isLight = theme.mode === 'light';
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(defaultEmail || '');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  // Render the login content immediately; avoid a hidden first frame if animation timing stalls.
  const [mounted] = useState(true);
  const [introVisible, setIntroVisible] = useState(false);
  const [introProgress, setIntroProgress] = useState(0);

  useEffect(() => {
    if (!introVisible) return undefined;
    let touchY = null;
    const move = (delta) => {
      setIntroProgress((value) => {
        const next = Math.max(0, Math.min(1, value + delta));
        if (next >= 1) window.setTimeout(() => setIntroVisible(false), 260);
        return next;
      });
    };
    const wheel = (event) => {
      event.preventDefault();
      move(event.deltaY > 0 ? Math.min(0.22, event.deltaY / 900) : Math.max(-0.16, event.deltaY / 900));
    };
    const touchStart = (event) => { touchY = event.touches?.[0]?.clientY ?? null; };
    const touchMove = (event) => {
      if (touchY === null) return;
      const y = event.touches?.[0]?.clientY ?? touchY;
      const delta = touchY - y;
      if (Math.abs(delta) > 2) {
        event.preventDefault();
        move(delta / 520);
        touchY = y;
      }
    };
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', touchStart, { passive: true });
    window.addEventListener('touchmove', touchMove, { passive: false });
    return () => {
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', touchStart);
      window.removeEventListener('touchmove', touchMove);
    };
  }, [introVisible]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!email.includes('@') || !email.includes('.')) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Password must be at least 8 characters.');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_BASE}/api/auth/${mode === 'signup' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: fullName.trim(), email: email.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'Authentication failed.');
      onAuthSuccess({ fullName: result.user?.name, email: result.user?.email, remember: true });
    } catch (err) {
      setError(err.message || 'Could not connect to Clarivo server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE}/api/auth/google`;
  };

  return (
    <div className="relative isolate min-h-screen w-full overflow-hidden bg-[#06130d] px-4 py-7 text-[#f5f5e9] sm:px-8 lg:px-12">
      <AnimatedBackground paletteId="emeraldNeon" />
      <div className="pointer-events-none absolute inset-0 -z-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(25,104,58,.24), transparent 48%), linear-gradient(115deg, rgba(3,12,8,.82), rgba(4,19,12,.54) 52%, rgba(3,12,8,.78))' }} />
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-[1450px] flex-col">
        <header className="mb-7 flex flex-col items-center text-center">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-200/45 bg-emerald-300/10 text-3xl shadow-[0_0_24px_rgba(74,222,128,.22)]">☏</div>
            <div className="text-5xl font-black tracking-[-.055em] text-[#f6f6ef] sm:text-6xl" style={{ textShadow: '0 0 24px rgba(111,220,132,.16)' }}>Clarivo<span className="text-[#d6c85f]">.</span></div>
          </div>
          <div className="mt-2 flex items-center gap-3 text-xs tracking-[.12em] text-emerald-100/75 sm:text-sm"><span className="h-px w-8 bg-emerald-200/40" />Clarity Before Creation.<span className="h-px w-8 bg-emerald-200/40" /></div>
        </header>

        <main className="grid flex-1 items-center gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(390px,510px)_minmax(220px,.72fr)] lg:gap-8">
          <section className="hidden min-w-0 items-center justify-center lg:flex">
            <div className="w-full max-w-[510px]">
              <div className="relative overflow-hidden rounded-[28px] border border-emerald-200/25 bg-[#061b15]/80 p-5 shadow-[0_20px_70px_rgba(0,0,0,.45),0_0_35px_rgba(34,197,94,.10)]">
                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-200/70 to-transparent" />
                <div className="mb-5 flex items-center justify-between"><span className="font-mono text-[10px] tracking-[.24em] text-emerald-200/65">THE CLARIVO FLOW</span><span className="rounded-full border border-emerald-300/25 px-2 py-1 text-[9px] text-emerald-200/70">01 — 03</span></div>
                <div className="grid grid-cols-3 items-center gap-2">
                  <div className="rounded-2xl border border-amber-200/35 bg-amber-200/[.06] px-2 py-5 text-center"><div className="mb-2 text-3xl text-amber-200">✦</div><div className="text-xs font-semibold">Idea</div></div>
                  <div className="text-center text-2xl text-emerald-200">→</div>
                  <div className="rounded-2xl border border-emerald-200/35 bg-emerald-200/[.06] px-2 py-5 text-center"><div className="mb-2 text-3xl text-emerald-200">▤</div><div className="text-xs font-semibold">Clarify</div></div>
                </div>
                <div className="my-3 flex items-center justify-center text-2xl text-emerald-200">↓</div>
                <div className="mx-auto max-w-[190px] rounded-2xl border border-emerald-200/35 bg-emerald-200/[.06] px-3 py-4 text-center"><div className="mb-2 text-3xl text-emerald-200">▧</div><div className="text-xs font-semibold">Project Brief</div><div className="mt-1 text-[10px] text-emerald-100/60">Clear. Structured. Ready.</div></div>
                <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[10px] text-emerald-100/65"><div className="rounded-xl bg-black/25 p-2">Understand</div><div className="rounded-xl bg-black/25 p-2">Validate</div><div className="rounded-xl bg-black/25 p-2">Create</div></div>
              </div>
              <p className="mt-4 text-center text-xs tracking-wide text-emerald-100/55">Turn scattered requests into a shared understanding.</p>
            </div>
          </section>

          <section className="relative mx-auto w-full max-w-[510px] rounded-[30px] border border-emerald-200/55 bg-[#06110c]/95 p-5 shadow-[0_0_18px_rgba(74,222,128,.18),0_0_55px_rgba(211,190,77,.13),inset_0_0_24px_rgba(74,222,128,.045)] sm:p-7">
            <div className="pointer-events-none absolute -inset-px rounded-[30px] bg-gradient-to-br from-emerald-300/20 via-transparent to-amber-200/20" />
            <div className="relative">
              <div className="mb-6 flex items-center gap-2 rounded-2xl border border-white/15 bg-black/45 p-1">
                <button type="button" onClick={() => { setMode('login'); setError(''); }} className={`flex-1 rounded-xl py-3 text-sm font-semibold transition ${mode === 'login' ? 'bg-gradient-to-r from-[#20b76b] to-[#e4bd4b] text-white shadow-[0_0_18px_rgba(74,222,128,.24)]' : 'text-slate-400 hover:text-white'}`}>Sign In</button>
                <button type="button" onClick={() => { setMode('signup'); setError(''); }} className={`flex-1 rounded-xl py-3 text-sm font-semibold transition ${mode === 'signup' ? 'bg-gradient-to-r from-[#20b76b] to-[#e4bd4b] text-white shadow-[0_0_18px_rgba(74,222,128,.24)]' : 'text-slate-400 hover:text-white'}`}>Create Account</button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4 text-sm">
                {mode === 'signup' && <label className="block space-y-2"><span className="font-medium text-emerald-50/85">Full Name</span><input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-emerald-100/20 bg-black/45 px-4 py-3 text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-300/70 focus:shadow-[0_0_14px_rgba(74,222,128,.12)]" /></label>}
                <label className="block space-y-2"><span className="font-medium text-emerald-50/85">Email Address</span><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-200">✉</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@clarivo.app" className="w-full rounded-xl border border-emerald-100/20 bg-black/45 py-3 pl-11 pr-4 text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-300/70" /></div></label>
                <label className="block space-y-2"><span className="font-medium text-emerald-50/85">Password</span><div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-200">♙</span><input type={showPwd ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-emerald-100/20 bg-black/45 py-3 pl-11 pr-16 text-white placeholder:text-slate-500 outline-none transition focus:border-emerald-300/70" /><button type="button" onClick={() => setShowPwd((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-emerald-100/75 hover:bg-white/10 hover:text-white">{showPwd ? 'Hide' : 'Show'}</button></div></label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-emerald-50/80"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-emerald-400" />Remember session</label>
                {error && <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">{error}</div>}
                <button type="submit" disabled={submitting} className="w-full rounded-xl border border-emerald-100/60 bg-gradient-to-r from-[#18b96b] via-[#83bd62] to-[#e7bd4c] py-3.5 font-bold text-[#07170d] shadow-[0_0_20px_rgba(74,222,128,.28)] transition hover:brightness-110 hover:shadow-[0_0_30px_rgba(74,222,128,.4)] active:scale-[.99] disabled:opacity-60">{submitting ? 'Connecting…' : mode === 'login' ? 'Sign In to CLARIVO  →' : 'Create Account & Enter  →'}</button>
              </form>
              <div className="my-5 flex items-center gap-3 text-[10px] font-mono uppercase tracking-[.2em] text-slate-400"><div className="h-px flex-1 bg-white/15" /><span>or continue with</span><div className="h-px flex-1 bg-white/15" /></div>
              <button type="button" onClick={handleGoogleLogin} className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-100/25 bg-[#020a07] py-3 text-sm font-semibold text-white transition hover:border-emerald-200/55 hover:bg-emerald-500/10"><span className="text-lg font-bold text-[#4285F4]">G</span>Google</button>
              <button type="button" onClick={() => onAuthSuccess({ fullName: 'Clarivo Demo User', email: 'demo@clarivo.app', remember: false })} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-100/20 bg-[#020a07] py-3 text-xs font-semibold text-emerald-50/85 transition hover:border-amber-200/50 hover:bg-amber-300/[.06]"><span className="text-base text-amber-300">⚡</span>Instant Demo Sign-In</button>
              <p className="mt-5 text-center text-[10px] text-emerald-100/45">By continuing, you agree to use Clarivo to turn ideas into clear requirements.</p>
            </div>
          </section>

          <aside className="hidden items-center justify-center lg:flex">
            <div className="w-full max-w-[270px] rotate-[1deg] rounded-[22px] border border-emerald-200/50 bg-[#092018]/85 p-5 shadow-[0_0_28px_rgba(74,222,128,.13)]">
              <div className="mb-5 font-mono text-[9px] tracking-[.2em] text-emerald-200/60">YOUR WORKFLOW</div>
              {[['▢','Discuss Idea'],['◎','Clarify Requirements'],['▱','Generate Brief'],['✓','Start with Clarity']].map(([symbol,label],index) => <div key={label} className="mb-5 flex items-center gap-3 last:mb-0"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/55 text-2xl text-emerald-300 shadow-[0_0_13px_rgba(74,222,128,.12)]">{symbol}</span><span className="text-xs font-semibold text-emerald-50/90">{label}</span></div>)}
            </div>
          </aside>
        </main>
        <footer className="mt-6 text-center text-[10px] tracking-[.12em] text-emerald-100/35">CLARIVO · CLARITY BEFORE CREATION</footer>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* POST-LOGIN CINEMATIC LOADING SCREEN (0-5s)                                 */
/* -------------------------------------------------------------------------- */
function PostLoginCinematicLoader({ theme, userName, isInitialized, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('zoom'); // 'zoom' | 'reveal' | 'exit'
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const signboardPalette = useMemo(
    () => WORKSPACES.map((w) => ({ color: w.color, border: w.borderHex, bg: w.bgHex })),
    []
  );

  const particles = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => {
        const sw = ['#cbd5e1', '#94a3b8', '#64748b', '#dbe4ea'][i % 4];
        return {
          id: i,
          left: `${(i * 37) % 100}%`,
          top: `${(i * 53) % 100}%`,
          size: (i % 3) + 1.6,
          duration: 5 + (i % 6),
          delay: (i % 5) * 0.35,
          color: sw,
        };
      }),
    [signboardPalette]
  );

  useEffect(() => {
    completedRef.current = false;
    const start = performance.now();
    const totalDuration = 2000;
    let rafId = 0;
    let exitTimer = 0;
    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      setProgress(100);
      setPhase('exit');
      exitTimer = window.setTimeout(() => onCompleteRef.current?.(), 560);
    };
    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / totalDuration);
      setProgress(Math.min(100, Math.round(t * 100)));
      if (elapsed >= 1250 && elapsed < 1750) setPhase('reveal');
      if (elapsed >= 1750) setPhase('exit');
      if (t < 1) rafId = requestAnimationFrame(tick);
      else finish();
    };
    rafId = requestAnimationFrame(tick);
    // A hard upper bound prevents the intro from ever trapping the user.
    const safetyTimer = window.setTimeout(finish, 2600);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(safetyTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[120] overflow-hidden flex flex-col items-center justify-center text-white transition-all duration-500 ${
        phase === 'exit' ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        perspective: '1600px',
        backgroundColor: '#030812',
      }}
    >
      <style>{`
        @keyframes clarivoZoomOutHero {
          0% {
            transform: scale(6.4) translateZ(260px);
            letter-spacing: 0.42em;
            opacity: 0.92;
          }
          22% {
            transform: scale(5.6) translateZ(210px);
            letter-spacing: 0.36em;
            opacity: 1;
          }
          65% {
            transform: scale(1.06) translateZ(24px);
            letter-spacing: 0.2em;
            opacity: 1;
          }
          92% {
            transform: scale(1) translateZ(0px);
            letter-spacing: 0.22em;
            opacity: 1;
          }
          100% {
            transform: scale(0.72) translateZ(-120px);
            letter-spacing: 0.26em;
            opacity: 0;
          }
        }
        @keyframes clarivoStreakA {
          0%, 100% { transform: translate3d(-12%, -8%, 0) rotate(-14deg) scale(1); opacity: 0.36; }
          50% { transform: translate3d(10%, 6%, 0) rotate(-10deg) scale(1.14); opacity: 0.68; }
        }
        @keyframes clarivoStreakB {
          0%, 100% { transform: translate3d(12%, 10%, 0) rotate(18deg) scale(1); opacity: 0.32; }
          50% { transform: translate3d(-10%, -8%, 0) rotate(14deg) scale(1.18); opacity: 0.62; }
        }
        @keyframes clarivoDustDrift {
          0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.25; }
          50% { transform: translate3d(10px, -28px, 0); opacity: 0.92; }
        }
      `}</style>

      {/* Signboard-Matched Deep Teal/Cosmic Backdrop & Atmospheric Lighting */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            `radial-gradient(ellipse at 50% 48%, rgba(50, 105, 116, 0.22), rgba(12, 35, 47, 0.34) 38%, ${theme.bg || '#030812'} 78%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -left-1/4 top-1/4 w-[140vw] h-32 blur-3xl"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(180, 198, 205, 0.15), rgba(111, 151, 163, 0.2), transparent)',
          animation: 'clarivoStreakA 6.5s ease-in-out infinite',
        }}
      />
      <div
        className="pointer-events-none absolute -right-1/4 bottom-1/4 w-[140vw] h-28 blur-3xl"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(148, 163, 184, 0.12), rgba(203, 213, 225, 0.18), transparent)',
          animation: 'clarivoStreakB 7.8s ease-in-out infinite',
        }}
      />

      {/* Signboard-Color Floating Particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 14px ${p.color}`,
              animation: `clarivoDustDrift ${p.duration}s ease-in-out ${p.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Hero CLARIVO Wordmark Matched to 3D Signboard Palette */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
        <div
          className="font-bold uppercase select-none whitespace-nowrap text-[24vw] sm:text-[18vw] lg:text-[13.5vw] leading-none text-transparent bg-clip-text"
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            backgroundImage: 'linear-gradient(180deg, #f8fafc 0%, #cbd5e1 42%, #7f8b98 68%, #e2e8f0 100%)',
            filter: 'drop-shadow(0 0 30px rgba(203, 213, 225, 0.25))',
            animation: 'clarivoZoomOutHero 2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
            transformStyle: 'preserve-3d',
          }}
        >
          CLARIVO
        </div>

        {/* Tagline & Progress Reveal (3–4.5s) */}
        <div
          className={`mt-8 flex flex-col items-center gap-3.5 transition-all duration-700 ${
            phase === 'reveal' || phase === 'exit' || progress >= 58
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {WORKSPACES.map((w) => (
              <span
                key={w.id}
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#cbd5e1', boxShadow: '0 0 8px rgba(203,213,225,.55)' }}
              />
            ))}
          </div>
          <div className="text-[11px] font-mono uppercase tracking-[0.28em] text-slate-300/85">
            Welcome, {userName || 'Explorer'}
          </div>
          <p className="text-base sm:text-xl font-medium text-slate-100 tracking-tight">
            Turning ideas into clear requirements.
          </p>

          <div className="w-64 sm:w-80 space-y-2 pt-1">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden backdrop-blur-md border border-white/10">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #64748b, #e2e8f0, #94a3b8)',
                  boxShadow: '0 0 18px rgba(203, 213, 225, 0.42)',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Initializing workspace</span>
              <span className="text-slate-200 font-semibold">{progress}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN APP                                                                   */
/* -------------------------------------------------------------------------- */
export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...INITIAL_STATE, ...JSON.parse(saved) } : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (!saved) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        profile: { ...DEFAULT_SETTINGS.profile, ...(parsed.profile || {}) },
        appearance: {
          ...DEFAULT_SETTINGS.appearance,
          ...(parsed.appearance || {}),
          motionPalette: parsed.appearance?.motionPalette || THEMES[parsed.appearance?.themeId]?.palette || DEFAULT_SETTINGS.appearance.motionPalette,
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const authResult = params.get('auth');
    if (authResult === 'failed') {
      window.history.replaceState({}, '', window.location.pathname);
      return;
    }
    const verifySession = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/auth/me`, { credentials: 'include' });
        if (!response.ok) throw new Error('No active session');
        const result = await response.json();
        if (!active || !result.user) return;
        setSettings((p) => ({ ...p, profile: { ...p.profile, fullName: result.user.name || p.profile.fullName, email: result.user.email || p.profile.email } }));
        setIsAuthenticated(true);
        if (authResult === 'success') setShowPostLoginLoader(true);
        if (authResult) window.history.replaceState({}, '', window.location.pathname);
      } catch {
        if (active && authResult === 'success') {
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
    };
    verifySession();
    return () => { active = false; };
  }, []);

  const [showPostLoginLoader, setShowPostLoginLoader] = useState(false);
  const [workspaceInitialized, setWorkspaceInitialized] = useState(false);
  const [activeWs, setActiveWs] = useState(null);
  const [hoveredSignpost, setHoveredSignpost] = useState(null);
  const [navInfoId, setNavInfoId] = useState(null);
  const [workspaceIntro, setWorkspaceIntro] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSettingsSection, setActiveSettingsSection] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState('Auto-saved');
  const [toast, setToast] = useState(null);
  const [clockNow, setClockNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setClockNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const workspaceScrollRef = useRef(null);
  const closeTimerRef = useRef(null);
  const introTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const activeTheme = useMemo(
    () => THEMES[settings.appearance.themeId] || THEMES.midnight,
    [settings.appearance.themeId]
  );
  const isLight = activeTheme.mode === 'light';
  const motionPalette = settings.appearance.motionPalette || activeTheme.palette || 'cyanGold';

  const moduleStatuses = useMemo(
    () => Object.fromEntries(CLARIVO_MODULES.map((module) => [module.id, getModuleLiveStatus(module.id, data)])),
    [data]
  );

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveStatus('Auto-saved');
    } catch {}
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // Synchronize post-login cinematic loader with real app initialization readiness
  useEffect(() => {
    if (!showPostLoginLoader) return;
    let cancelled = false;
    const checkReady = async () => {
      try {
        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }
      } catch {}
      requestAnimationFrame(() => {
        if (!cancelled) setWorkspaceInitialized(true);
      });
    };
    checkReady();
    return () => {
      cancelled = true;
    };
  }, [showPostLoginLoader]);

  const closeWorkspace = useCallback(() => {
    if (!activeWs) return;
    setIsClosing(true);
    setIsFlipped(false);
    clearTimeout(closeTimerRef.current);
    clearTimeout(introTimerRef.current);
    setWorkspaceIntro(false);
    closeTimerRef.current = setTimeout(() => {
      setActiveWs(null);
      setIsClosing(false);
    }, 780);
  }, [activeWs]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (logoutModalOpen) setLogoutModalOpen(false);
        else if (activeSettingsSection) setActiveSettingsSection(null);
        else if (activeWs) closeWorkspace();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeWs, activeSettingsSection, logoutModalOpen, closeWorkspace]);

  const logActivity = useCallback((workspace, action) => {
    setData((prev) => ({
      ...prev,
      project: { ...prev.project, updatedAt: nowISO() },
      auditLog: [{ id: uid('LOG'), workspace, action, timestamp: nowISO() }, ...prev.auditLog].slice(0, 60),
    }));
  }, []);

  const manualSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveStatus('Saved manually');
      showToast('Project state persisted to localStorage');
    } catch {
      showToast('Failed to save to localStorage', 'error');
    }
  };

  const openWorkspace = useCallback((id) => {
    clearTimeout(closeTimerRef.current);
    clearTimeout(introTimerRef.current);
    setIsClosing(false);
    setDdOpen(false);
    setProfileOpen(false);
    if (workspaceScrollRef.current) workspaceScrollRef.current.scrollTop = 0;
    if (activeWs === id && isFlipped) return;
    // Create/resume audio synchronously inside the signpost click gesture;
    // schedule the whoosh to begin exactly when the card starts rotating.
    playWorkspaceFlipSound(1.05);
    setWorkspaceIntro(true);
    setActiveWs(id);
    setIsFlipped(false);
    introTimerRef.current = setTimeout(() => {
      setWorkspaceIntro(false);
      setIsFlipped(true);
    }, 1050);
  }, [activeWs, isFlipped]);

  const activeWsMeta = WORKSPACES.find((w) => w.id === activeWs);
  const activeModuleStatus = activeWs ? moduleStatuses[activeWs] : null;

  const handleAuthSuccess = ({ fullName, email }) => {
    setSettings((p) => ({
      ...p,
      profile: {
        ...p.profile,
        email: email || p.profile.email,
        fullName: fullName || p.profile.fullName,
      },
    }));
    setWorkspaceInitialized(true);
    setShowPostLoginLoader(false);
    setIsAuthenticated(true);
    try { localStorage.removeItem(AUTH_KEY); } catch {}
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        theme={activeTheme}
        paletteId={motionPalette}
        defaultEmail={settings.profile.email}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div
      className="clarivo-app-entrance relative isolate w-screen h-screen overflow-hidden select-none sm:select-auto transition-colors duration-300"
      style={{ fontFamily: "'Inter', sans-serif", backgroundColor: 'transparent' }}
      onClick={() => { setDdOpen(false); setProfileOpen(false); }}
    >
      <style>{`
        @keyframes clarivoAppEntrance {
          0% { opacity: 0; transform: translate3d(0, 34px, 0) scale(.975); filter: blur(9px); }
          55% { opacity: 1; filter: blur(1px); }
          100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
        }
        .clarivo-app-entrance { animation: clarivoAppEntrance 1.65s cubic-bezier(.16,1,.3,1) both; }
        @media (prefers-reduced-motion: reduce) { .clarivo-app-entrance { animation: none; } }
      `}</style>
      <AnimatedBackground paletteId={motionPalette} />

      {/* Enter the workspaces directly after authentication; no extra centered brand splash. */}

      {/* Floating constellation navigation — no sidebar panel */}
      <nav className="clarivo-constellation-nav fixed left-5 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-3" aria-label="Workspace navigation">
        <span className="clarivo-constellation-label">NAV</span>
        <span className="clarivo-constellation-line" aria-hidden="true" />
        {WORKSPACES.map((item, index) => {
          const selected = activeWs === item.id;
          return (
            <button key={item.id} type="button" title={item.title} aria-label={item.title} onClick={() => setNavInfoId((current) => current === item.id ? null : item.id)}
              className={`clarivo-constellation-bubble group relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold transition-all duration-300 ${selected || navInfoId === item.id ? 'is-active' : ''}`}
              style={{ '--bubble-accent': item.color, '--bubble-border': item.borderHex, '--bubble-bg': item.bgHex, '--bubble-index': index }}>
              {item.num || String(index + 1).padStart(2, '0')}
              <span className="clarivo-constellation-tooltip">{item.title}</span>
            </button>
          );
        })}
      </nav>
      {navInfoId && (() => {
        const info = WORKSPACES.find((item) => item.id === navInfoId);
        if (!info) return null;
        return (
          <div className="fixed left-[76px] top-1/2 z-50 w-[min(300px,calc(100vw-100px))] -translate-y-1/2 rounded-2xl border p-4 text-left shadow-2xl backdrop-blur-2xl" style={{ borderColor: `${info.color}88`, background: 'linear-gradient(145deg, rgba(5,18,30,.97), rgba(3,9,18,.97))', boxShadow: `0 0 30px ${info.color}22` }}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[.2em]" style={{ color: info.color }}>WORKSPACE {info.num}</span>
              <button type="button" onClick={() => setNavInfoId(null)} className="text-slate-400 hover:text-white" aria-label="Close workspace information">×</button>
            </div>
            <h3 className="mb-2 text-sm font-bold text-white">{info.title}</h3>
            <p className="text-xs leading-relaxed text-slate-300">{info.desc}. {info.summary}.</p>
            <button type="button" onClick={() => { setNavInfoId(null); openWorkspace(info.id); }} className="mt-3 rounded-lg px-3 py-2 text-xs font-semibold text-slate-950" style={{ background: info.color }}>Open workspace →</button>
          </div>
        );
      })()}

      {/* Profile shortcut — top right */}
      <button type="button" onClick={() => setActiveSettingsSection('profile')}
        className="clarivo-top-profile fixed right-5 top-5 z-50 flex items-center gap-2.5 rounded-2xl border border-amber-200/20 bg-[#071824]/85 px-3 py-2 text-left text-slate-100 shadow-[0_12px_38px_rgba(0,0,0,.32)] backdrop-blur-xl transition-all duration-300 hover:border-amber-200/45 hover:shadow-[0_0_24px_rgba(226,184,87,.12)]">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200/40 bg-gradient-to-br from-amber-200 to-[#b87935] text-sm font-extrabold text-[#10202a]">
          {settings.profile.fullName.slice(0, 1).toUpperCase()}
          <span className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-[#071824] bg-emerald-300" />
        </span>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-[130px] truncate text-[11px] font-bold text-white">{settings.profile.fullName}</span>
          <span className="mt-0.5 block text-[8px] font-mono tracking-[.14em] text-amber-200/75">MY PROFILE ↗</span>
        </span>
      </button>

      {/* CLARIVO brand mark */}
      {!activeWs && (
        <div className="fixed left-4 top-3 z-50 pointer-events-none select-none sm:left-6 sm:top-4">
          <svg viewBox="0 0 520 150" role="img" aria-label="CLARIVO — Clarity Before Creation" className="h-auto w-[155px] drop-shadow-[0_5px_18px_rgba(190,205,220,.16)] sm:w-[215px] lg:w-[245px]">
            <defs>
              <linearGradient id="clarivo-logo-star" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f8fbff"/><stop offset=".28" stopColor="#7d8b98"/><stop offset=".52" stopColor="#f1f5f8"/><stop offset=".76" stopColor="#687887"/><stop offset="1" stopColor="#dce4eb"/>
              </linearGradient>
              <linearGradient id="clarivo-logo-type" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffffff"/><stop offset=".32" stopColor="#aebbc7"/><stop offset=".58" stopColor="#f4f7fa"/><stop offset="1" stopColor="#667786"/>
              </linearGradient>
              <filter id="clarivo-logo-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <g transform="translate(5 8)" fill="none" stroke="url(#clarivo-logo-star)" strokeWidth="10" strokeLinejoin="bevel" filter="url(#clarivo-logo-glow)">
              <path d="M68 8 L91 53 L137 69 L94 87 L69 132 L44 88 L4 70 L45 53 Z"/>
              <path d="M68 8 L68 43 L91 53 M137 69 L105 69 L94 87 M69 132 L69 99 L44 88 M4 70 L34 70 L45 53" opacity=".9"/>
            </g>
            <text x="158" y="82" fill="url(#clarivo-logo-type)" fontFamily="Arial,sans-serif" fontSize="61" fontWeight="700" letterSpacing="2">CLARIVO</text>
            <text x="160" y="119" fill="#aebbc7" fontFamily="Arial,sans-serif" fontSize="17" fontWeight="700" letterSpacing="3.2">CLARITY BEFORE CREATION</text>
          </svg>
        </div>
      )}

      {/* Compact live date and time display */}
      <div className="clarivo-datetime fixed bottom-5 right-5 z-40" aria-label="Current date and time">
        <div className="clarivo-datetime-day">{clockNow.toLocaleDateString(undefined, { weekday: 'long' })}</div>
        <div className="clarivo-datetime-date">{clockNow.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</div>
        <div className="clarivo-datetime-time"><span className="clarivo-clock-dot" />{clockNow.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}</div>
      </div>

      {/* 3D Signpost Canvas */}
      <div className="fixed inset-0 z-10">
        <SignpostScene
          activeWorkspace={activeWs}
          onOpenWorkspace={openWorkspace}
          onHoverWorkspace={setHoveredSignpost}
          projectName={data.project.name}
          themeBg={settings.appearance.bgColor || activeTheme.bg}
          isLightTheme={isLight}
          moduleStatuses={moduleStatuses}
        />
      </div>

      {/* Hover title reveal shared by every signpost */}

      {/* Floating 3D Flip Workspace Card Overlay */}
      {activeWs && activeWsMeta && (
        <div
          className={`fixed inset-0 z-40 flex items-center justify-center lg:justify-end lg:pl-[110px] lg:pr-10 xl:pr-14 p-3 sm:p-6 pt-20 transition-[background-color,backdrop-filter] duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] ${isFlipped || isClosing ? 'bg-[#020914]/75 backdrop-blur-[10px]' : 'bg-transparent pointer-events-none'}`}
          style={{ perspective: '1450px', perspectiveOrigin: '54% 48%' }}
          onClick={(e) => { if (e.target === e.currentTarget) closeWorkspace(); }}
        >
          <FlippedModuleCard
            isFlipped={isFlipped}
            onClick={(e) => e.stopPropagation()}
            accentColor={activeWsMeta.color}
            onMouseEnter={playCardHoverSound}
            className="clarivo-workspace-frame relative w-full max-w-[1080px] h-[88vh] max-h-[920px]"
          >
            {/* Front Face */}
            <div
              className="clarivo-workspace-front absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-8 text-center shadow-2xl overflow-hidden"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
                willChange: 'transform',
                transform: 'rotateY(180deg) translateZ(1px)',
                background: `radial-gradient(circle at 50% 24%, ${activeWsMeta.color}30, transparent 42%), linear-gradient(145deg, #102737 0%, #071521 56%, #040a14 100%)`,
                border: `1px solid ${activeWsMeta.color}99`,
                boxShadow: `0 0 0 1px ${activeWsMeta.color}22, 0 28px 90px rgba(0,0,0,.62), 0 0 70px ${activeWsMeta.color}18`,
              }}
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[26px] flex items-center justify-center font-mono text-3xl sm:text-4xl font-bold text-[#061522] shadow-2xl mb-6 ring-4 ring-white/10" style={{ backgroundColor: activeWsMeta.color }}>
                {activeWsMeta.num}
              </div>
              <h2 className="clarivo-display text-4xl sm:text-6xl font-bold tracking-tight text-white">{activeWsMeta.title}</h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">{activeWsMeta.summary || activeWsMeta.desc}</p>
              {activeModuleStatus && (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-semibold">
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-slate-200">{activeModuleStatus.owner}</span>
                  <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-slate-200">{activeModuleStatus.itemCount} ITEMS</span>
                  <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-amber-200">{activeModuleStatus.pendingCount} PENDING</span>
                  <span className="rounded-full border border-emerald-300/25 bg-emerald-300/10 px-3 py-1.5 text-emerald-200">{activeModuleStatus.statusLabel}</span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-slate-400">{activeModuleStatus.lastUpdated}</span>
                </div>
              )}
            </div>

            {/* Back Face */}
            <div
              className="clarivo-workspace-backface absolute inset-0 rounded-3xl backdrop-blur-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100"
              style={{
                border: `1px solid ${activeWsMeta.color}88`,
                background: `radial-gradient(ellipse at 0% 0%, ${activeWsMeta.color}18, transparent 48%), radial-gradient(ellipse at 100% 100%, ${activeWsMeta.color}0c, transparent 42%), linear-gradient(145deg, #071521 0%, #06111c 58%, #040b13 100%)`,
                boxShadow: `0 0 0 1px ${activeWsMeta.color}22, 0 28px 90px rgba(0,0,0,.62), 0 0 55px ${activeWsMeta.color}20`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
                willChange: 'transform',
                transform: 'rotateY(0deg) translateZ(1px)',
              }}
            >
              <div className="clarivo-workspace-topbar relative z-10 px-4 sm:px-7 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0" style={{ borderBottom: `1px solid ${activeWsMeta.color}55`, background: `linear-gradient(90deg, ${activeWsMeta.color}20, ${activeWsMeta.color}08 58%, transparent)`, boxShadow: `0 5px 24px ${activeWsMeta.color}10` }}>
                <div className="flex items-center gap-3.5">
                  <button onClick={closeWorkspace} className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/15 text-xs font-mono text-slate-100 flex items-center gap-1.5">
                    <Icon name="arrowLeft" className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md border" style={{ color: activeWsMeta.color, borderColor: `${activeWsMeta.color}55` }}>{activeWsMeta.num}</span>
                      <h2 className="clarivo-display text-xl sm:text-2xl text-white">{activeWsMeta.title}</h2>
                    </div>
                    <div className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-slate-300">{activeWsMeta.summary || activeWsMeta.desc}</div>
                    {activeModuleStatus && (
                      <div className="mt-2 text-[11px] font-medium tracking-wide text-slate-400">
                        {activeModuleStatus.owner} · {activeModuleStatus.itemCount} ITEMS · {activeModuleStatus.pendingCount} PENDING · {activeModuleStatus.statusLabel} · {activeModuleStatus.lastUpdated}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-400/10 border border-emerald-300/25 text-[11px] font-semibold text-emerald-200">{saveStatus}</span>
                  <button onClick={manualSave} className="px-3.5 py-1.5 rounded-full text-[#040d10] font-semibold text-xs flex items-center gap-1.5" style={{ backgroundColor: activeWsMeta.color, boxShadow: `0 0 18px ${activeWsMeta.color}44` }}>
                    <Icon name="save" className="w-3.5 h-3.5" /><span>Save</span>
                  </button>
                </div>
              </div>
              <div ref={workspaceScrollRef} key={activeWs} className="clarivo-workspace-content relative z-10 flex-1 p-5 sm:p-7 overflow-y-auto w-full" style={{ background: `radial-gradient(ellipse at 0% 0%, ${activeWsMeta.color}18, transparent 58%), radial-gradient(ellipse at 100% 100%, ${activeWsMeta.color}10, transparent 52%), linear-gradient(145deg, #071521 0%, #06111c 60%, #040b13 100%)`, boxShadow: `inset 0 0 90px ${activeWsMeta.color}0c` }}>
                {activeWs === 'ai' && <WorkspaceAI data={data} setData={setData} logActivity={logActivity} showToast={showToast} onJump={openWorkspace} />}
                {activeWs === 'requirements' && <WorkspaceRequirements data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'client' && <WorkspaceClient data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'brief' && <WorkspaceBrief data={data} setData={setData} logActivity={logActivity} showToast={showToast} accentColor={activeWsMeta.color} />}
                {activeWs === 'scope' && <WorkspaceScope data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'tasks' && <WorkspaceTasks data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'export' && <WorkspaceExport data={data} showToast={showToast} />}
                {activeWs === 'analytics' && <WorkspaceAnalytics data={data} />}
              </div>
            </div>
          </FlippedModuleCard>
          {workspaceIntro && (
            <div className="clarivo-zone-intro" key={activeWs} aria-hidden="true">
              <div className="clarivo-zone-intro-line">CLARIVO WORKSPACE / 0{(WORKSPACES.findIndex((item) => item.id === activeWs) + 1)}</div>
              <div className="clarivo-zone-intro-title">{activeWs === 'client' ? 'CLIENT ZONE' : `${activeWsMeta.title} ZONE`}</div>
              <div className="clarivo-zone-intro-sub">ENTERING YOUR WORKSPACE</div>
            </div>
          )}
        </div>
      )}

      {/* Profile & Settings Modal */}
      {activeSettingsSection && (
        <ProfileSettingsModal
          section={activeSettingsSection}
          setSection={setActiveSettingsSection}
          settings={settings}
          setSettings={setSettings}
          onClose={() => setActiveSettingsSection(null)}
          showToast={showToast}
          onRequestLogout={() => { setActiveSettingsSection(null); setLogoutModalOpen(true); }}
        />
      )}

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm" onClick={() => setLogoutModalOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-[#07161b] border border-white/15 p-6 text-white shadow-2xl space-y-4">
            <h3 className="text-lg font-bold">Are you sure you want to log out?</h3>
            <p className="text-xs text-slate-300">Your local project data will remain saved in this browser.</p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setLogoutModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/10 text-xs">Cancel</button>
              <button
                onClick={() => {
                  setLogoutModalOpen(false);
                  setActiveWs(null);
                  setActiveSettingsSection(null);
                  fetch(`${API_BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' }).catch(() => {});
                  setIsAuthenticated(false);
                  try { localStorage.removeItem(AUTH_KEY); } catch {}
                  showToast('Logged out successfully');
                }}
                className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-[80] px-4 py-2.5 rounded-xl border text-xs font-mono shadow-2xl backdrop-blur-xl ${toast.type === 'error' ? 'bg-rose-500/20 border-rose-400/40 text-rose-200' : 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'}`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 01 — AI INTELLIGENCE                                             */
/* -------------------------------------------------------------------------- */
function WorkspaceAI({ data, setData, logActivity, showToast, onJump }) {
  const [analysis, setAnalysis] = useState(() => runHeuristicAnalysis(data.rawRequestText));

  const handleAnalyze = () => {
    const raw = data.rawRequestText.trim();
    if (!raw) return showToast('Please enter a project request.', 'error');

    const res = runHeuristicAnalysis(raw);
    const sentences = raw.split(/(?<=[.!?])\s+|\n+/).map((line) => line.trim()).filter((line) => line.length > 6);
    const requirementRows = sentences.slice(0, 16).map((sentence, index) => {
      const lower = sentence.toLowerCase();
      const isVague = VAGUE_WORDS.some((word) => new RegExp('\\b' + word + '\\b', 'i').test(sentence));
      const category = /\b(api|database|hosting|security|performance|browser|server|cloud)\b/i.test(lower)
        ? 'Technical'
        : /\b(customer|user|client|admin|business|price|budget|launch|deadline)\b/i.test(lower)
          ? 'Business' : 'Functional';
      const title = sentence.split(/\s+/).slice(0, 9).join(' ').replace(/[.,;:!?]+$/, '');
      return {
        id: 'REQ-' + String(index + 1).padStart(3, '0'),
        title: title.length > 58 ? title.slice(0, 55) + '…' : title,
        description: sentence,
        category,
        priority: /\b(payment|checkout|security|critical|launch|deadline)\b/i.test(lower) ? 'High' : 'Medium',
        status: isVague ? 'Unclear' : 'Confirmed',
        scope: 'Included',
      };
    });

    const questionRows = [
      ...res.vagueHits.map((hit, index) => ({
        id: 'Q-' + String(index + 1).padStart(3, '0'),
        text: 'Please define "' + hit.word + '" more precisely in: ' + hit.quote,
        priority: 'Medium',
        status: 'Pending',
      })),
      ...res.contradictions.map((item, index) => ({
        id: 'Q-' + String(res.vagueHits.length + index + 1).padStart(3, '0'),
        text: 'Resolve the contradiction: ' + item.title,
        priority: 'Critical',
        status: 'Pending',
      })),
    ];

    const featureSentences = sentences.filter((line) =>
      /\b(feature|allow|enable|support|include|provide|integrate|manage|track|create|build|send|upload|download|search|filter|login|payment|dashboard|report|notification|booking|cart|checkout)\b/i.test(line)
    );
    const taskRows = (featureSentences.length ? featureSentences : res.objectives).slice(0, 12).map((line, index) => ({
      id: 'TSK-' + String(index + 1).padStart(3, '0'),
      title: line.length > 76 ? line.slice(0, 73) + '…' : line,
      status: 'Not Started',
    }));

    const briefSections = {
      ...data.briefSections,
      'Project Overview': sentences[0] || 'Project overview to be confirmed.',
      'Objectives': res.objectives.join('\n') || 'Objectives to be confirmed.',
      'Functional Requirements': requirementRows.filter((r) => r.category === 'Functional').map((r) => '- ' + r.description).join('\n') || 'No functional requirements identified yet.',
      'Technical Requirements': requirementRows.filter((r) => r.category === 'Technical').map((r) => '- ' + r.description).join('\n') || 'Technical requirements to be confirmed.',
      'Scope': 'Included\n' + requirementRows.map((r) => '- ' + r.title).join('\n'),
      'Open Questions': questionRows.map((q) => '- ' + q.text).join('\n') || 'No open questions detected by the local heuristic scan.',
    };

    setAnalysis(res);
    setData((previous) => ({
      ...previous,
      requirements: requirementRows,
      questions: questionRows,
      tasks: taskRows,
      briefSections,
      auditLog: [{
        id: uid('LOG'),
        workspace: '01 AI INTELLIGENCE',
        action: 'Generated ' + requirementRows.length + ' requirements, ' + questionRows.length + ' clarification questions and ' + taskRows.length + ' tasks from request text',
        timestamp: nowISO(),
      }, ...previous.auditLog].slice(0, 60),
      project: { ...previous.project, updatedAt: nowISO() },
    }));
    showToast('Analysis synced to all workspaces');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-300/30">
        <span className="text-xs text-amber-100"><strong>Local Analysis</strong> — findings are synced to Requirements, Scope, Tasks and Brief Studio.</span>
        <button onClick={handleAnalyze} className="px-4 py-1.5 rounded-lg bg-[#d8c98e] hover:bg-[#eee0a9] text-[#10170f] font-semibold text-xs">Analyze &amp; Sync</button>
      </div>
      <textarea
        value={data.rawRequestText}
        onChange={(e) => setData((p) => ({ ...p, rawRequestText: e.target.value }))}
        rows={8}
        placeholder="Describe the project, required features, users, deadlines and constraints..."
        className="w-full rounded-xl bg-black/40 border border-amber-200/20 p-3.5 text-sm text-slate-100 focus:border-amber-300/60 focus:outline-none"
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Objectives</div><div className="text-2xl font-bold text-[#d8c98e]">{analysis.objectives.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Features</div><div className="text-2xl font-bold text-emerald-300">{analysis.features.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Contradictions</div><div className="text-2xl font-bold text-rose-300">{analysis.contradictions.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Vague Flags</div><div className="text-2xl font-bold text-amber-300">{analysis.vagueHits.length}</div></div>
      </div>
      <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
        <span>{data.requirements.length} requirements</span><span>·</span><span>{data.questions.length} open questions</span><span>·</span><span>{data.tasks.length} tasks</span>
      </div>
      <button onClick={() => onJump('requirements')} className="text-xs font-mono text-[#d8c98e] hover:underline">Open 02 Requirements →</button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 02 — REQUIREMENTS                                                */
/* -------------------------------------------------------------------------- */
function WorkspaceRequirements({ data, setData, logActivity, showToast }) {
  const [search, setSearch] = useState('');
  const filtered = data.requirements.filter((r) => `${r.id} ${r.title} ${r.description}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search requirements..." className="px-3.5 py-2 rounded-xl bg-black/30 border border-white/10 text-xs text-white w-64" />
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.02]">
        <table className="w-full text-left text-xs">
          <thead className="bg-white/[0.04] text-[10px] font-mono uppercase text-slate-400">
            <tr><th className="p-3">ID</th><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3">Scope</th></tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-white/[0.04]">
                <td className="p-3 font-mono text-cyan-300">{r.id}</td>
                <td className="p-3 font-medium text-white">{r.title}</td>
                <td className="p-3 text-slate-300">{r.category}</td>
                <td className="p-3">
                  <select value={r.status} onChange={(e) => {
                    const status = e.target.value;
                    setData((p) => ({ ...p, requirements: p.requirements.map((item) => item.id === r.id ? { ...item, status } : item) }));
                    logActivity('02 REQUIREMENT CLASSIFICATION', `Updated ${r.id} to ${status}`);
                    showToast(`${r.id} marked ${status}`);
                  }} className="rounded-lg border border-white/10 bg-[#071521] px-2 py-1 text-[10px] text-white">
                    {['Confirmed', 'Unclear', 'Missing'].map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td className="p-3 text-slate-300">{r.scope}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Confirmed: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
    Unclear: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
    Missing: 'bg-rose-500/15 text-rose-300 border-rose-400/35',
    Pending: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
    Answered: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/35',
    Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  };
  return <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${styles[status] || 'bg-white/10 text-slate-200 border-white/20'}`}>{status}</span>;
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 03 — CLIENT ZONE                                                 */
/* -------------------------------------------------------------------------- */
function WorkspaceClient({ data, setData, logActivity, showToast }) {
  const [msgText, setMsgText] = useState('');
  const sendMessage = (e) => {
    e.preventDefault();
    if (!msgText.trim()) return;
    setData((p) => ({ ...p, messages: [...p.messages, { id: uid('MSG'), sender: 'Clarivo PM', text: msgText.trim(), timestamp: nowISO() }] }));
    logActivity('03 CLIENT ZONE', 'Sent clarification message to client');
    setMsgText('');
    showToast('Message sent');
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {data.messages.map((m) => (
          <div key={m.id} className="p-3 rounded-xl bg-black/35 border border-white/10">
            <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1"><span>{m.sender}</span><span>{formatTime(m.timestamp)}</span></div>
            <p>{m.text}</p>
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Type update..." className="flex-1 px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#e2b857] text-[#040d10] font-semibold">Send</button>
      </form>
      <div className="space-y-2 pt-2">
        <div className="font-mono text-[10px] tracking-[.16em] text-[#e2b857]">PRIORITISED CLARIFICATION QUESTIONS</div>
        {data.questions.map((q) => (
          <div key={q.id} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex justify-between gap-2"><span className="font-mono text-[#e2b857]">{q.id} · {q.priority || 'Normal'} PRIORITY</span><StatusBadge status={q.status} /></div>
            <div className="font-medium text-white">{q.text}</div>
            <select value={q.status} onChange={(e) => {
              const status = e.target.value;
              setData((p) => ({ ...p, questions: p.questions.map((item) => item.id === q.id ? { ...item, status } : item) }));
              logActivity('03 CLARIFICATION HUB', `Question ${q.id} marked ${status}`);
            }} className="mt-1 rounded-lg border border-white/10 bg-[#071521] px-2 py-1 text-[10px] text-white">
              <option>Pending</option><option>Answered</option><option>Resolved</option>
            </select>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-2xl border border-emerald-300/20 bg-emerald-400/[0.04] p-4 space-y-3">
        <div>
          <div className="font-mono text-[10px] tracking-[.16em] text-emerald-300">CLIENT VERIFICATION CHECKPOINT</div>
          <p className="mt-1 text-slate-300">Review the AI's understanding and update each requirement after the client confirms or corrects it.</p>
        </div>
        {data.requirements.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2">
            <span className="min-w-0 flex-1 text-white">{r.title}</span>
            <select value={r.status} onChange={(e) => {
              const status = e.target.value;
              setData((p) => ({ ...p, requirements: p.requirements.map((item) => item.id === r.id ? { ...item, status } : item) }));
              logActivity('CLIENT VERIFICATION', `Client status for ${r.id}: ${status}`);
              showToast(`${r.id} verification updated`);
            }} className="rounded-lg border border-white/10 bg-[#071521] px-2 py-1 text-[10px] text-white">
              <option>Confirmed</option><option>Unclear</option><option>Missing</option>
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 04 — BRIEF STUDIO                                                */
/* -------------------------------------------------------------------------- */
function WorkspaceBrief({ data, setData, logActivity, showToast, accentColor = '#e2b857' }) {
  const [activeSec, setActiveSec] = useState(BRIEF_SECTION_KEYS[0]);
  return (
    <div className="grid md:grid-cols-3 gap-4 text-xs" style={{ '--brief-accent': accentColor }}>
      <div className="space-y-1 max-h-[60vh] overflow-y-auto rounded-2xl p-2 border" style={{ borderColor: `${accentColor}30`, background: `linear-gradient(145deg, ${accentColor}0d, rgba(2,10,18,.28))` }}>
        {BRIEF_SECTION_KEYS.map((sec) => (
          <button key={sec} onClick={() => setActiveSec(sec)} className="w-full text-left px-3 py-2 rounded-xl transition-all duration-200" style={activeSec === sec ? { background: `${accentColor}27`, color: accentColor, border: `1px solid ${accentColor}75`, boxShadow: `0 0 18px ${accentColor}20, inset 3px 0 0 ${accentColor}` } : { color: '#cbd5e1', border: '1px solid transparent' }}>
            {sec}
          </button>
        ))}
      </div>
      <div className="md:col-span-2 rounded-2xl p-3 sm:p-4 border" style={{ borderColor: `${accentColor}38`, background: `radial-gradient(circle at 100% 0%, ${accentColor}12, transparent 48%), rgba(2,10,18,.24)`, boxShadow: `0 0 28px ${accentColor}0b` }}>
        <h3 className="font-bold text-sm mb-3" style={{ color: accentColor }}>{activeSec}</h3>
        <textarea
          value={data.briefSections[activeSec] || ''}
          onChange={(e) => setData((p) => ({ ...p, briefSections: { ...p.briefSections, [activeSec]: e.target.value } }))}
          rows={14}
          className="w-full rounded-xl bg-black/50 p-3.5 font-mono text-slate-100 outline-none transition-shadow" style={{ border: `1px solid ${accentColor}55`, boxShadow: `inset 0 0 24px ${accentColor}0b, 0 0 16px ${accentColor}12`, caretColor: accentColor }}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 05 — SCOPE LAB                                                   */
/* -------------------------------------------------------------------------- */
function WorkspaceScope({ data, setData, logActivity, showToast }) {
  const cols = ['Included', 'Undecided', 'Excluded'];
  const move = (id, scope) => {
    setData((p) => ({ ...p, requirements: p.requirements.map((r) => (r.id === id ? { ...r, scope } : r)) }));
    logActivity('05 SCOPE LAB', `Moved ${id} to ${scope}`);
    showToast(`Moved ${id} → ${scope}`);
  };
  return (
    <div className="grid md:grid-cols-3 gap-4 text-xs">
      {cols.map((col) => (
        <div key={col} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2.5">
          <div className="font-mono uppercase text-cyan-300">{col}</div>
          {data.requirements.filter((r) => r.scope === col).map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-black/35 border border-white/10 space-y-2">
              <div className="font-semibold text-white">{r.title}</div>
              <div className="flex flex-wrap gap-1">
                {cols.filter((c) => c !== col).map((t) => (
                  <button key={t} onClick={() => move(r.id, t)} className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px]">→ {t}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 06 — TASK STATION                                                */
/* -------------------------------------------------------------------------- */
function WorkspaceTasks({ data, setData, logActivity }) {
  const statuses = ['Not Started', 'In Progress', 'Review', 'Completed'];
  const move = (id, status) => {
    setData((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, status } : t)) }));
    logActivity('06 TASK STATION', `Moved ${id} to ${status}`);
  };
  const generateChecklist = () => {
    const generated = data.requirements.filter((r) => r.status === 'Confirmed').map((r, index) => ({
      id: 'DEL-' + String(index + 1).padStart(3, '0'),
      title: r.title,
      status: 'Not Started',
    }));
    setData((p) => ({ ...p, tasks: generated }));
    logActivity('06 DELIVERABLES CHECKLIST', `Generated ${generated.length} deliverables from confirmed requirements`);
  };
  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/20 bg-amber-300/[0.04] p-4">
        <div><div className="font-mono text-[10px] tracking-[.16em] text-amber-300">ACTIONABLE DELIVERABLES</div><p className="mt-1 text-slate-300">Build the checklist directly from client-confirmed requirements.</p></div>
        <button onClick={generateChecklist} className="rounded-xl bg-amber-300 px-3 py-2 font-semibold text-[#171204]">Generate from Confirmed Requirements</button>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
      {statuses.map((st) => (
        <div key={st} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 space-y-2.5">
          <div className="font-mono uppercase text-amber-300">{st}</div>
          {data.tasks.filter((t) => t.status === st).map((t) => (
            <div key={t.id} className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-2">
              <div className="font-semibold text-white">{t.title}</div>
              <select value={t.status} onChange={(e) => move(t.id, e.target.value)} className="w-full px-2 py-1 rounded bg-white/10 text-[10px]">
                {statuses.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 07 — EXPORT HUB                                                  */
/* -------------------------------------------------------------------------- */
function WorkspaceExport({ data, showToast }) {
  const content = BRIEF_SECTION_KEYS.map((k) => `## ${k}\n${data.briefSections[k] || 'TO BE CONFIRMED'}\n`).join('\n');
  const download = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clarivo-brief-${data.project.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded project brief');
  };
  return (
    <div className="space-y-4 text-xs">
      <div className="flex gap-2">
        <button onClick={download} className="px-4 py-2 rounded-xl bg-emerald-400 text-[#040d10] font-semibold">Download Brief (.txt)</button>
        <button onClick={() => window.print()} className="px-4 py-2 rounded-xl bg-white/10 border border-white/15">Print / PDF</button>
      </div>
      <pre className="p-4 rounded-2xl bg-black/40 border border-white/10 font-mono whitespace-pre-wrap max-h-[55vh] overflow-y-auto">{content}</pre>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 08 — ANALYTICS                                                   */
/* -------------------------------------------------------------------------- */
function WorkspaceAnalytics({ data }) {
  const total = data.requirements.length;
  const confirmed = data.requirements.filter((r) => r.status === 'Confirmed').length;
  return (
    <div className="space-y-5 text-xs">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Requirements</div><div className="text-2xl font-bold text-cyan-300">{total}</div></div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Confirmed</div><div className="text-2xl font-bold text-emerald-300">{confirmed}</div></div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Open Questions</div><div className="text-2xl font-bold text-[#e2b857]">{data.questions.filter((q) => q.status === 'Pending').length}</div></div>
        <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Tasks</div><div className="text-2xl font-bold text-pink-300">{data.tasks.length}</div></div>
      </div>
      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
        <div className="font-mono uppercase text-slate-400">Recent Activity</div>
        {data.auditLog.slice(0, 8).map((l) => (
          <div key={l.id} className="flex justify-between py-1 border-b border-white/5">
            <span><strong className="text-cyan-300 mr-2">{l.workspace}</strong>{l.action}</span>
            <span className="text-slate-500">{formatTime(l.timestamp)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
