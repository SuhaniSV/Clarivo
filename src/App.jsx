import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREEJS from 'three';

/* -------------------------------------------------------------------------- */
/* CONSTANTS & DESIGN TOKENS                                                  */
/* -------------------------------------------------------------------------- */
const STORAGE_KEY = 'clarivo_platform_v1';
const SETTINGS_KEY = 'clarivo_settings_v1';

const THEMES = {
  midnight: { id: 'midnight', name: 'Midnight Navy', mode: 'dark', bg: '#030812', card: '#07161b', accent: '#e2b857', secondary: '#22d3ee' },
  dark: { id: 'dark', name: 'Premium Dark', mode: 'dark', bg: '#09090b', card: '#141417', accent: '#d4af37', secondary: '#a1a1aa' },
  light: { id: 'light', name: 'Light Minimal', mode: 'light', bg: '#f4f6f9', card: '#ffffff', accent: '#0f766e', secondary: '#2563eb' },
  teal: { id: 'teal', name: 'Ocean Teal', mode: 'dark', bg: '#041418', card: '#08262c', accent: '#2dd4bf', secondary: '#38bdf8' },
  graphite: { id: 'graphite', name: 'Graphite', mode: 'dark', bg: '#111317', card: '#1c1f26', accent: '#f59e0b', secondary: '#94a3b8' },
  aurora: { id: 'aurora', name: 'Aurora', mode: 'dark', bg: '#09071a', card: '#14102d', accent: '#a78bfa', secondary: '#34d399' },
};

const WORKSPACES = [
  { id: 'ai', num: '01', title: 'AI INTELLIGENCE', short: 'AI Analysis', color: '#22d3ee', bgHex: '#0a2a33', borderHex: '#22d3ee', desc: 'Heuristic request analyzer, extraction & clarification engine' },
  { id: 'requirements', num: '02', title: 'REQUIREMENTS', short: 'Requirements', color: '#a78bfa', bgHex: '#1f1538', borderHex: '#a78bfa', desc: 'Requirement management board, duplicate & conflict detection' },
  { id: 'client', num: '03', title: 'CLIENT ZONE', short: 'Client Zone', color: '#f59e0b', bgHex: '#2e1d08', borderHex: '#f59e0b', desc: 'Client communication, Q&A triage & response conversion' },
  { id: 'brief', num: '04', title: 'BRIEF STUDIO', short: 'Brief Studio', color: '#3b82f6', bgHex: '#0d2147', borderHex: '#60a5fa', desc: 'Editable 14-section project brief generator & version history' },
  { id: 'scope', num: '05', title: 'SCOPE LAB', short: 'Scope Lab', color: '#38bdf8', bgHex: '#0a2436', borderHex: '#38bdf8', desc: 'Scope intelligence, dependencies, creep alerts & SRS outline' },
  { id: 'tasks', num: '06', title: 'TASK STATION', short: 'Task Station', color: '#34d399', bgHex: '#0a2b20', borderHex: '#34d399', desc: 'Deliverables, Kanban board, subtasks & milestone tracking' },
  { id: 'export', num: '07', title: 'EXPORT HUB', short: 'Export Hub', color: '#818cf8', bgHex: '#171a42', borderHex: '#818cf8', desc: 'Real Blob downloads for briefs, CSVs, SRS & print-to-PDF' },
  { id: 'analytics', num: '08', title: 'ANALYTICS', short: 'Analytics', color: '#f472b6', bgHex: '#331227', borderHex: '#f472b6', desc: 'Live KPI intelligence, SVG charts & audit activity log' },
];

const BRIEF_SECTION_KEYS = [
  'Project Overview', 'Objectives', 'Target Audience', 'User Roles',
  'Functional Requirements', 'Non-functional Requirements', 'Technical Requirements',
  'Scope', 'Deliverables', 'Timeline', 'Responsibilities',
  'Acceptance Criteria', 'Risks and Assumptions', 'Open Questions',
];

const VAGUE_WORDS = ['asap', 'modern', 'fast', 'flexible', 'scalable', 'simple', 'easy', 'intuitive', 'seamless', 'user-friendly', 'robust', 'soon', 'tbd', 'somehow', 'nice', 'clean'];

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
    return iso;
  }
}

/* -------------------------------------------------------------------------- */
/* INITIAL SEED DATA & DEFAULT SETTINGS                                       */
/* -------------------------------------------------------------------------- */
const INITIAL_STATE = {
  project: {
    id: 'PRJ-2027-01',
    name: 'Aurelia Commerce Portal (Demo)',
    version: '1.2',
    updatedAt: nowISO(),
    clientName: 'Elena Vance',
    clientEmail: 'elena@aurelia-retail.example',
    isDemo: true,
  },
  rawRequestText: `We need a modern public e-commerce website where anyone can browse our luxury homeware catalog and buy products ASAP. Customers should be able to filter by material, add items to a persistent cart, and checkout with Stripe or Apple Pay. Note: Every visitor must log in to see wholesale prices and complete orders. We also want it to be super fast, scalable, and easy to manage from a simple admin dashboard. Target launch is ideally within 8 weeks, though budget and hosting provider are still TBD.`,
  requirements: [
    { id: 'REQ-001', title: 'Public Product Catalog & Filtering', description: 'Allow visitors to browse homeware products and filter by material, category, and availability.', category: 'Functional', priority: 'Critical', status: 'Confirmed', evidenceSource: '"We need a modern public e-commerce website where anyone can browse our luxury homeware catalog"', scope: 'Included', conflictsWith: ['REQ-003'], createdAt: nowISO() },
    { id: 'REQ-002', title: 'Shopping Cart & Stripe Checkout', description: 'Persistent shopping cart with secure checkout supporting Stripe credit cards and express wallets.', category: 'Functional', priority: 'Critical', status: 'Confirmed', evidenceSource: '"add items to a persistent cart, and checkout with Stripe or Apple Pay"', scope: 'Included', conflictsWith: [], createdAt: nowISO() },
    { id: 'REQ-003', title: 'Mandatory Login for Price Visibility', description: 'Require authentication before displaying wholesale pricing and enabling checkout.', category: 'Business', priority: 'High', status: 'Unclear', evidenceSource: '"Every visitor must log in to see wholesale prices and complete orders"', scope: 'Undecided', conflictsWith: ['REQ-001'], createdAt: nowISO() },
    { id: 'REQ-004', title: 'Admin Inventory Dashboard', description: 'Back-office panel for staff to add/edit products, stock counts, and view orders.', category: 'Functional', priority: 'Medium', status: 'Unclear', evidenceSource: '"easy to manage from a simple admin dashboard"', scope: 'Included', conflictsWith: [], createdAt: nowISO() },
    { id: 'REQ-005', title: 'Performance & Scalability Targets', description: 'Sub-2s page load time and cloud auto-scaling during seasonal drops.', category: 'Non-functional', priority: 'High', status: 'Unclear', evidenceSource: '"We also want it to be super fast, scalable"', scope: 'Included', conflictsWith: [], createdAt: nowISO() },
    { id: 'REQ-006', title: 'Hosting Provider & Budget Cap', description: 'Define production cloud infrastructure (AWS/Vercel) and approved project budget.', category: 'Technical', priority: 'Critical', status: 'Missing', evidenceSource: '"budget and hosting provider are still TBD"', scope: 'Undecided', conflictsWith: [], createdAt: nowISO() },
    { id: 'REQ-007', title: 'Mobile Native iOS/Android Apps', description: 'Dedicated mobile apps outside the responsive web portal.', category: 'Technical', priority: 'Low', status: 'Confirmed', evidenceSource: 'Explicitly deferred to Phase 2 during initial scoping.', scope: 'Excluded', conflictsWith: [], createdAt: nowISO() },
  ],
  questions: [
    { id: 'Q-001', text: 'Should retail prices be visible publicly while wholesale prices require login, or should ALL prices be hidden behind login?', priority: 'Critical', status: 'Pending', answer: '', sourceReqId: 'REQ-003', createdAt: nowISO() },
    { id: 'Q-002', text: 'Which cloud hosting provider (e.g., Vercel, AWS, GCP) and approximate monthly infra budget do you prefer?', priority: 'Critical', status: 'Pending', answer: '', sourceReqId: 'REQ-006', createdAt: nowISO() },
    { id: 'Q-003', text: 'Will the admin dashboard require role-based access (e.g., Super Admin vs. Fulfillment Staff)?', priority: 'Important', status: 'Answered', answer: 'Yes, two roles: Owner (full access) and Warehouse Staff (orders & stock only).', sourceReqId: 'REQ-004', createdAt: nowISO() },
  ],
  messages: [
    { id: 'MSG-001', sender: 'Client (Elena Vance)', text: 'We are aiming for an 8-week launch window before our autumn homeware collection drops.', timestamp: nowISO() },
    { id: 'MSG-002', sender: 'Clarivo PM', text: 'Received! I flagged a conflict between the public catalog requirement and mandatory login for pricing. Added Q-001 for quick sign-off.', timestamp: nowISO() },
  ],
  briefSections: {
    'Project Overview': 'Aurelia Commerce Portal is a web-based luxury homeware e-commerce platform enabling browsing, persistent cart, and Stripe/Apple Pay checkout.',
    'Objectives': 'Launch a high-converting web storefront within 8 weeks with reliable order management and clear pricing governance.',
    'Target Audience': 'Direct-to-consumer luxury homeware buyers and verified wholesale interior designers.',
    'User Roles': 'Guest Visitor, Registered Retail Customer, Wholesale Buyer, Owner Admin, Warehouse Staff.',
    'Functional Requirements': '- REQ-001: Public Product Catalog & Filtering\n- REQ-002: Shopping Cart & Stripe Checkout\n- REQ-004: Admin Inventory Dashboard (TO BE CONFIRMED roles)',
    'Non-functional Requirements': '- REQ-005: Sub-2s load time & responsive mobile-first layout (thresholds TO BE CONFIRMED).',
    'Technical Requirements': '- Payment: Stripe + Apple Pay\n- Hosting & Database: TO BE CONFIRMED (see Q-002).',
    'Scope': 'Included: Catalog, Cart, Stripe Checkout, Admin Dashboard.\nExcluded: Native iOS/Android apps (Phase 2).',
    'Deliverables': 'Design System, Responsive Web Storefront, Checkout Integration, Admin Panel, QA & Launch Runbook.',
    'Timeline': 'Target 8-week sprint cycle (milestones pending Q-001 and Q-002 resolution).',
    'Responsibilities': 'Clarivo Team: Architecture, UI/UX, Dev, QA. Client: Product assets, Stripe keys, UAT sign-off.',
    'Acceptance Criteria': 'Users can filter catalog, add to cart, complete test Stripe payment, and receive order confirmation.',
    'Risks and Assumptions': 'Risk: Price gating ambiguity (REQ-003) blocks catalog UI. Assumption: Client supplies high-res catalog CSV.',
    'Open Questions': '- Q-001: Public vs. gated wholesale pricing?\n- Q-002: Hosting provider and budget cap?',
  },
  briefVersions: [{ id: 'VER-1', label: 'v1.0 — Initial Seed Draft', timestamp: nowISO(), snapshot: null }],
  tasks: [
    { id: 'TSK-001', reqId: 'REQ-001', title: 'Design & Build Product Catalog Grid', description: 'Responsive catalog cards with material and category filters.', owner: 'Maya R.', priority: 'Critical', dueDate: '2027-01-18', status: 'In Progress', dependencies: [], acceptanceCriteria: 'Filters update grid in <200ms with empty-state handling.', subtasks: [{ id: 'ST-1', text: 'Create filter sidebar UI', done: true }, { id: 'ST-2', text: 'Connect search & material facets', done: false }] },
    { id: 'TSK-002', reqId: 'REQ-002', title: 'Integrate Stripe & Apple Pay Checkout', description: 'Persistent cart sync with Stripe Checkout session & webhooks.', owner: 'Arjun K.', priority: 'Critical', dueDate: '2027-01-25', status: 'Not Started', dependencies: ['TSK-001'], acceptanceCriteria: 'Test card payments succeed and trigger order receipt.', subtasks: [{ id: 'ST-3', text: 'Configure Stripe test keys', done: false }, { id: 'ST-4', text: 'Verify webhook signature', done: false }] },
    { id: 'TSK-003', reqId: 'REQ-004', title: 'Admin Order & Inventory Table', description: 'CRUD table for products and stock adjustments.', owner: 'Liam T.', priority: 'Medium', dueDate: '2027-02-02', status: 'Review', dependencies: ['TSK-001'], acceptanceCriteria: 'Owner can add/edit SKU; Warehouse role updates stock only.', subtasks: [{ id: 'ST-5', text: 'Role-gated routes', done: true }, { id: 'ST-6', text: 'Stock adjustment modal', done: true }] },
  ],
  auditLog: [
    { id: 'LOG-1', workspace: 'SYSTEM', action: 'Initialized local demo project Aurelia Commerce Portal (PRJ-2027-01)', timestamp: nowISO() },
    { id: 'LOG-2', workspace: '02 REQUIREMENTS', action: 'Flagged conflict between REQ-001 and REQ-003', timestamp: nowISO() },
    { id: 'LOG-3', workspace: '03 CLIENT ZONE', action: 'Client answered Q-003 (Admin role permissions)', timestamp: nowISO() },
  ],
};

const DEFAULT_SETTINGS = {
  profile: {
    fullName: 'Aarav Sharma',
    username: 'aarav.clarivo',
    email: 'aarav@clarivo.app',
    phone: '',
    bio: 'Product Lead turning ambiguous client requests into crisp, actionable project briefs.',
    location: 'Lucknow, India',
    language: 'English',
    timezone: 'Asia/Kolkata (IST)',
    role: 'Product Manager',
    interests: 'AI Scoping, SaaS Architecture, UX Strategy',
    avatarUrl: '',
    createdAt: '2026-08-14',
  },
  security: {
    twoFactorEnabled: false,
    sessions: [
      { id: 'SES-1', device: 'MacBook Pro • Chrome 131', location: 'Lucknow, IN', lastActive: 'Active now', current: true },
      { id: 'SES-2', device: 'iPhone 16 • Safari', location: 'Lucknow, IN', lastActive: '2 hours ago', current: false },
    ],
  },
  appearance: {
    themeId: 'midnight',
    primaryAccent: '#e2b857',
    bgColor: '#030812',
    density: 'Comfortable',
    fontSize: 'Medium',
    reduceMotion: false,
  },
  notifications: {
    projectUpdates: true,
    statusChanges: true,
    deadlines: true,
    aiCompleted: true,
    aiSuggestions: true,
    securityAlerts: true,
    inApp: true,
    email: true,
    dnd: false,
    quietStart: '22:00',
    quietEnd: '07:00',
    sound: true,
  },
  ai: {
    style: 'Professional',
    length: 'Balanced',
    creativity: 40,
    language: 'English',
    askClarifying: true,
    structured: true,
    highlightMissing: true,
    detectConflicts: true,
    instructions: 'Always ground recommendations in explicit client evidence and flag vague timelines.',
  },
  archived: [
    { id: 'ARC-1', name: 'Legacy V1 Discovery Notes', type: 'Archived notes', created: '2026-09-02', archived: '2026-11-18' },
    { id: 'ARC-2', name: 'Phase 2 Mobile App Draft', type: 'Archived briefs', created: '2026-10-11', archived: '2026-12-04' },
  ],
};

/* -------------------------------------------------------------------------- */
/* INLINE SVG ICONS                                                           */
/* -------------------------------------------------------------------------- */
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const paths = {
    arrowLeft: <path d="M19 12H5M12 19l-7-7 7-7" />,
    check: <path d="M20 6L9 17l-5-5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />,
    edit: <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />,
    alert: <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01" />,
    download: <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />,
    save: <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2zM17 21v-8H7v8M7 3v5h8" />,
    sparkles: <path d="M12 3l1.9 5.8a2 2 0 001.3 1.3L21 12l-5.8 1.9a2 2 0 00-1.3 1.3L12 21l-1.9-5.8a2 2 0 00-1.3-1.3L3 12l5.8-1.9a2 2 0 001.3-1.3L12 3z" />,
    chevronDown: <path d="M6 9l6 6 6-6" />,
    upload: <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" />,
    send: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />,
    refresh: <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />,
    printer: <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z" />,
    close: <path d="M18 6L6 18M6 6l12 12" />,
    user: <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />,
    logout: <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />,
  };
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.sparkles}
    </svg>
  );
};

/* -------------------------------------------------------------------------- */
/* HEURISTIC ANALYZER (01 AI INTELLIGENCE)                                    */
/* -------------------------------------------------------------------------- */
function runHeuristicAnalysis(text) {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length > 6);
  const lower = text.toLowerCase();

  const objectives = sentences.filter((s) => /\b(need|want|aim|goal|launch|build|create|enable)\b/i.test(s)).slice(0, 4);
  const features = sentences.filter((s) => /\b(catalog|filter|cart|checkout|stripe|pay|dashboard|admin|login|auth|search|report|export|notification|profile|order)\b/i.test(s));
  const users = [...new Set((text.match(/\b(customers?|visitors?|buyers?|users?|admins?|staff|wholesale|retail|clients?|owners?|managers?|teams?)\b/gi) || []).map((w) => w.toLowerCase()))];
  const timelines = sentences.filter((s) => /\b(week|month|day|deadline|launch|quarter|q[1-4]|timeline|asap|by\s+\w+)\b/i.test(s));

  const vagueHits = [];
  sentences.forEach((s) => {
    VAGUE_WORDS.forEach((w) => {
      if (new RegExp(`\\b${w}\\b`, 'i').test(s)) vagueHits.push({ word: w, quote: s });
    });
  });

  const contradictions = [];
  if (/\b(public|anyone|guest)\b/i.test(lower) && /\b(must log in|login required|mandatory login|login to see)\b/i.test(lower)) {
    contradictions.push({
      title: 'Public Access vs. Mandatory Login',
      detail: 'The request mentions both public browsing ("anyone can browse") and mandatory login ("must log in to see"). Clarify which pages or prices are gated.',
    });
  }
  if (/\b(simple|minimal|mvp)\b/i.test(lower) && /\b(dashboard|scalable|multi-role|enterprise|apple pay|stripe)\b/i.test(lower)) {
    contradictions.push({
      title: 'Simple Scope vs. Feature Depth',
      detail: 'Request asks for a "simple" build alongside custom admin dashboards and multi-method checkout.',
    });
  }

  const missing = [];
  if (!/\b(\$|usd|inr|eur|budget|cost)\b/i.test(lower) || /\bbudget.*tbd\b/i.test(lower)) missing.push({ topic: 'Budget & Commercial Cap', question: 'What is the approved budget ceiling or phase-1 spend range?' });
  if (!/\b(aws|gcp|azure|vercel|netlify|heroku|hosting)\b/i.test(lower) || /\bhosting.*tbd\b/i.test(lower)) missing.push({ topic: 'Hosting & Infrastructure', question: 'Which cloud hosting provider and region should be used?' });
  if (!/\b(gdpr|pci|hipaa|soc2|security|ssl|encryption)\b/i.test(lower)) missing.push({ topic: 'Security & Compliance', question: 'Are there specific compliance requirements (e.g., GDPR, PCI-DSS)?' });
  if (!/\b(role|permission|rbac|super admin)\b/i.test(lower)) missing.push({ topic: 'Role-Based Permissions', question: 'Which user roles exist and what can each role access?' });

  return {
    analyzedAt: nowISO(),
    sentenceCount: sentences.length,
    objectives,
    features,
    users,
    timelines,
    vagueHits,
    contradictions,
    missing,
    confirmedCards: features.slice(0, 3).map((q, i) => ({ title: `Candidate Requirement #${i + 1}`, quote: q, status: 'Confirmed' })),
    unclearCards: vagueHits.slice(0, 3).map((v) => ({ title: `Vague Term: "${v.word}"`, quote: v.quote, status: 'Unclear' })),
    missingCards: missing.map((m) => ({ title: m.topic, quote: m.question, status: 'Missing' })),
  };
}

/* -------------------------------------------------------------------------- */
/* 3D SIGNPOST SCENE COMPONENT (Three.js r128)                                */
/* -------------------------------------------------------------------------- */
function Signpost3D({ activeWorkspace, onOpenWorkspace, projectName, themeBg, isLightTheme }) {
  const containerRef = useRef(null);
  const activeWsRef = useRef(activeWorkspace);
  const sceneRef = useRef(null);
  const [threeReady] = useState(true);
  const [hoverInfo, setHoverInfo] = useState(null);
  const hoverPillRef = useRef(null);

  useEffect(() => {
    activeWsRef.current = activeWorkspace;
  }, [activeWorkspace]);

  // Dynamically update 3D scene background & fog whenever Appearance theme changes
  useEffect(() => {
    if (!sceneRef.current) return;
    const col = new THREEJS.Color(themeBg || '#030812');
    sceneRef.current.background = col;
    if (sceneRef.current.fog) sceneRef.current.fog.color.copy(col);
  }, [themeBg]);

  useEffect(() => {
    if (!threeReady || !containerRef.current) return;
    const THREE = THREEJS;
    const el = containerRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialBg = new THREE.Color(themeBg || '#030812');
    scene.background = initialBg;
    scene.fog = new THREE.FogExp2(themeBg || '#030812', 0.028);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(44, (el.clientWidth || window.innerWidth) / (el.clientHeight || window.innerHeight), 0.1, 100);
    camera.position.set(0, 1.35, 11.8);

    scene.add(new THREE.AmbientLight('#e2f1ff', 0.42));
    const keyLight = new THREE.DirectionalLight('#f4d28b', 1.45);
    keyLight.position.set(7, 10, 9);
    scene.add(keyLight);
    const tealRim = new THREE.DirectionalLight('#22d3ee', 0.95);
    tealRim.position.set(-9, 5, -7);
    scene.add(tealRim);
    const goldPoint = new THREE.PointLight('#e2b857', 2.4, 24);
    goldPoint.position.set(2.5, 2.2, 3.8);
    scene.add(goldPoint);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Central Metallic Pole
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1b262c', metalness: 0.88, roughness: 0.28 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 15, 24), poleMat);
    pole.position.y = 0.2;
    rootGroup.add(pole);

    // Glowing concentric gold & cyan base rings
    const baseRingGold = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.035, 12, 64),
      new THREE.MeshBasicMaterial({ color: '#e2b857', transparent: true, opacity: 0.72 })
    );
    baseRingGold.rotation.x = Math.PI / 2;
    baseRingGold.position.y = -4.25;
    rootGroup.add(baseRingGold);

    const baseRingCyan = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.025, 12, 64),
      new THREE.MeshBasicMaterial({ color: '#22d3ee', transparent: true, opacity: 0.42 })
    );
    baseRingCyan.rotation.x = Math.PI / 2;
    baseRingCyan.position.y = -4.25;
    rootGroup.add(baseRingCyan);

    // Decorative gold rings on pole
    for (let y = -3.6; y <= 4.2; y += 1.05) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.18, 0.026, 10, 28),
        new THREE.MeshStandardMaterial({ color: '#e2b857', metalness: 0.92, roughness: 0.2 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      rootGroup.add(ring);
    }

    const makeBoardTex = (ws) => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 240;
      const ctx = c.getContext('2d');

      const bgGrad = ctx.createLinearGradient(0, 0, c.width, c.height);
      bgGrad.addColorStop(0, ws.bgHex);
      bgGrad.addColorStop(1, '#050912');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, c.width, c.height);

      ctx.strokeStyle = ws.borderHex;
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, c.width - 28, c.height - 28);

      // Rounded number badge
      ctx.fillStyle = ws.borderHex;
      ctx.fillRect(36, 44, 128, c.height - 88);
      ctx.fillStyle = '#040d10';
      ctx.font = '700 62px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ws.num, 100, c.height / 2 + 2);

      // Pure white centered title & subtitle
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 62px "Space Grotesk", "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(ws.title, 580, 96);

      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.font = '500 28px "Inter", sans-serif';
      ctx.fillText(ws.desc.slice(0, 46), 580, 158);

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 8;
      return tex;
    };

    const boards = [];
    WORKSPACES.forEach((ws, idx) => {
      const yPos = 3.2 - idx * 0.92;
      const angle = idx * 0.78 - 0.35;
      const offset = idx % 2 === 0 ? 1.65 : -1.65;

      const boardGroup = new THREE.Group();
      boardGroup.position.set(0, yPos, 0);
      boardGroup.rotation.y = angle;

      const tex = makeBoardTex(ws);
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: ws.color,
        emissiveMap: tex,
        emissiveIntensity: 0.3,
        roughness: 0.22,
        metalness: 0.45,
      });
      const sideMat = new THREE.MeshStandardMaterial({ color: ws.bgHex, emissive: ws.color, emissiveIntensity: 0.18, metalness: 0.7, roughness: 0.3 });

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.78, 0.12), [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]);
      mesh.position.x = offset;
      mesh.userData = { workspace: ws };
      boardGroup.add(mesh);

      // Electric pulse border (inner arc + outer glow) around each signboard
      const bw = 1.88, bh = 0.43, segs = 12;
      const basePts = [];
      const pushEdge = (x1, y1, x2, y2) => {
        for (let i = 0; i < segs; i++) {
          const u = i / segs;
          basePts.push([x1 + (x2 - x1) * u, y1 + (y2 - y1) * u]);
        }
      };
      pushEdge(-bw, -bh, bw, -bh);
      pushEdge(bw, -bh, bw, bh);
      pushEdge(bw, bh, -bw, bh);
      pushEdge(-bw, bh, -bw, -bh);
      const arcPos = new Float32Array((basePts.length + 1) * 3);
      const arcGeo = new THREE.BufferGeometry();
      arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPos, 3));
      const arcMat = new THREE.LineBasicMaterial({ color: '#e0f7ff', transparent: true, opacity: 0.75 });
      const arcLine = new THREE.Line(arcGeo, arcMat);
      arcLine.position.z = 0.068;
      mesh.add(arcLine);

      const glowPos = new Float32Array((basePts.length + 1) * 3);
      const glowGeo = new THREE.BufferGeometry();
      glowGeo.setAttribute('position', new THREE.BufferAttribute(glowPos, 3));
      const glowMat = new THREE.LineBasicMaterial({ color: ws.color, transparent: true, opacity: 0.48 });
      const glowLine = new THREE.Line(glowGeo, glowMat);
      glowLine.position.z = 0.064;
      mesh.add(glowLine);

      mesh.userData.electric = { basePts, arcGeo, arcMat, glowGeo, glowMat, seed: idx * 1.73 };

      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.14), poleMat);
      bracket.position.x = offset > 0 ? 0.15 : -0.15;
      boardGroup.add(bracket);

      rootGroup.add(boardGroup);
      boards.push(mesh);
    });

    const pCount = 220;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 24;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#e2b857', size: 0.055, transparent: true, opacity: 0.45 }));
    scene.add(dust);

    let isDragging = false, prevX = 0, prevY = 0;
    let targetRotY = 0, targetCamY = 1.35, targetDist = 11.8;
    let hoveredMesh = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const scaleVec = new THREE.Vector3();

    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true; prevX = e.clientX; prevY = e.clientY;
    };
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      if (hoverPillRef.current) {
        hoverPillRef.current.style.left = `${e.clientX}px`;
        hoverPillRef.current.style.top = `${e.clientY}px`;
      }
      if (isDragging) {
        targetRotY += (e.clientX - prevX) * 0.008;
        targetCamY = Math.max(-2.6, Math.min(4.6, targetCamY + (e.clientY - prevY) * 0.012));
        prevX = e.clientX; prevY = e.clientY;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(boards, false);
      if (hits.length > 0) {
        hoveredMesh = hits[0].object;
        setHoverInfo(hoveredMesh.userData.workspace);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredMesh = null;
        setHoverInfo(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };
    const onPointerUp = () => { isDragging = false; };
    const onClick = (e) => {
      if (e.target !== renderer.domElement) return;
      if (hoveredMesh?.userData?.workspace) onOpenWorkspace(hoveredMesh.userData.workspace.id);
    };
    const onWheel = (e) => {
      if (e.target !== renderer.domElement) return;
      targetDist = Math.max(7.2, Math.min(16.5, targetDist + e.deltaY * 0.006));
      targetRotY += e.deltaY * 0.001;
    };
    const onResize = () => {
      const w = el.clientWidth || window.innerWidth;
      const h = el.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const damp = 1 - Math.exp(-8 * dt);
      const currentActiveId = activeWsRef.current;
      const isDesktop = window.innerWidth >= 1024;

      if (!isDragging && !hoveredMesh) targetRotY += (currentActiveId ? 0.05 : 0.13) * dt;

      const desiredGroupX = currentActiveId ? (isDesktop ? -3.8 : 0) : 0;
      rootGroup.position.x += (desiredGroupX - rootGroup.position.x) * damp;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * damp;
      camera.position.y += (targetCamY - camera.position.y) * damp;
      const desiredDist = currentActiveId ? (isDesktop ? 13.0 : 12.6) : targetDist;
      camera.position.z += (desiredDist - camera.position.z) * damp;
      camera.lookAt(currentActiveId && isDesktop ? -1.4 : 0, 0.2, 0);

      dust.rotation.y = t * 0.015;
      baseRingGold.rotation.z = t * 0.25;
      baseRingCyan.rotation.z = -t * 0.18;

      boards.forEach((b) => {
        const isActive = b.userData?.workspace?.id === currentActiveId;
        const isHovered = b === hoveredMesh;
        const s = isActive ? 1.16 : isHovered ? 1.32 : 1.0;
        scaleVec.set(s, s, s);
        b.scale.lerp(scaleVec, damp);

        const desiredZ = isActive ? 0.55 : isHovered ? 0.85 : 0;
        b.position.z += (desiredZ - b.position.z) * damp;

        if (isActive) {
          b.material[4].emissive.set('#e2b857');
          b.material[4].emissiveIntensity = 0.72 + Math.sin(t * 2.6) * 0.12;
        } else {
          b.material[4].emissive.set(b.userData.workspace.color);
          b.material[4].emissiveIntensity = isHovered ? 0.65 : 0.28;
        }

        // Update animated electric pulse arcs around each signboard
        const elData = b.userData.electric;
        if (elData) {
          const { basePts, arcGeo, arcMat, glowGeo, glowMat, seed } = elData;
          const speed = isHovered ? 18 : isActive ? 11 : 6.5;
          const amp = isHovered ? 0.055 : isActive ? 0.036 : 0.022;
          const aArr = arcGeo.attributes.position.array;
          const gArr = glowGeo.attributes.position.array;

          for (let i = 0; i < basePts.length; i++) {
            const [bx, by] = basePts[i];
            const wave =
              Math.sin(t * speed + i * 0.9 + seed) * 0.55 +
              Math.sin(t * (speed * 1.9) - i * 1.7 + seed * 2.1) * 0.45;
            const jx = (Math.abs(by) > 0.4 ? wave * 0.35 : wave) * amp;
            const jy = (Math.abs(bx) > 1.8 ? wave * 0.35 : wave) * amp;
            const o = i * 3;
            aArr[o] = bx + jx;
            aArr[o + 1] = by + jy;
            aArr[o + 2] = 0;
            gArr[o] = bx + jx * 1.6;
            gArr[o + 1] = by + jy * 1.6;
            gArr[o + 2] = 0;
          }
          const last = basePts.length * 3;
          aArr[last] = aArr[0]; aArr[last + 1] = aArr[1]; aArr[last + 2] = 0;
          gArr[last] = gArr[0]; gArr[last + 1] = gArr[1]; gArr[last + 2] = 0;
          arcGeo.attributes.position.needsUpdate = true;
          glowGeo.attributes.position.needsUpdate = true;

          const pulse = 0.5 + 0.5 * Math.sin(t * (isHovered ? 14 : 4.5) + seed);
          arcMat.opacity = isHovered ? 0.98 : isActive ? 0.85 : 0.42 + pulse * 0.32;
          glowMat.opacity = isHovered ? 0.92 : isActive ? 0.68 : 0.28 + pulse * 0.24;
          glowMat.color.set(isActive ? '#e2b857' : b.userData.workspace.color);
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('click', onClick);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, [threeReady, onOpenWorkspace]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={containerRef}
        className={`w-full h-full transition-opacity duration-500 ${activeWorkspace ? 'opacity-85 lg:opacity-100 pointer-events-auto' : 'opacity-100'}`}
      />

      {!activeWorkspace && hoverInfo && (
        <div
          ref={hoverPillRef}
          className="fixed z-40 pointer-events-none -translate-x-1/2 -translate-y-[145%] px-3.5 py-1.5 rounded-full backdrop-blur-xl bg-[#07161b]/90 border border-[#e2b857]/50 shadow-2xl flex items-center gap-2 text-xs"
        >
          <span className="font-mono font-semibold text-[#e2b857]">{hoverInfo.num}</span>
          <span className="text-white font-medium tracking-wide">{hoverInfo.title}</span>
          <span className="text-cyan-300">↗</span>
        </div>
      )}

      {!activeWorkspace && (
        <div className="fixed bottom-6 left-5 sm:bottom-8 sm:left-8 z-20 max-w-sm pointer-events-none">
          <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#e2b857] mb-2">
            {projectName} • 8 Interactive Zones
          </div>
          <h1
            className={`text-4xl sm:text-5xl font-bold leading-[0.98] ${isLightTheme ? 'text-slate-900' : 'text-[#f4f0e8]'}`}
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Explore the<br />
            <span className={isLightTheme ? 'text-teal-600' : 'text-[#34d399]'}>8 Zones</span>
          </h1>
          <p className={`text-xs sm:text-sm mt-3 leading-relaxed ${isLightTheme ? 'text-slate-700' : 'text-slate-300/85'}`}>
            Drag to orbit, scroll to zoom, and click any 3D signboard to open the project intelligence workspace.
          </p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* PROFILE & SETTINGS MODAL (10 Dedicated Sections)                           */
/* -------------------------------------------------------------------------- */
const SETTINGS_SECTIONS = [
  { id: 'profile', label: 'My Profile' },
  { id: 'account', label: 'Account Settings' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'ai', label: 'AI Preferences' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'archived', label: 'Archived Items' },
  { id: 'help', label: 'Help & Support' },
  { id: 'about', label: 'About CLARIVO' },
];

function ProfileSettingsModal({ section, setSection, settings, setSettings, onClose, showToast, onRequestLogout }) {
  const activeTheme = THEMES[settings.appearance.themeId] || THEMES.midnight;
  const isLight = activeTheme.mode === 'light';
  const [profileDraft, setProfileDraft] = useState(settings.profile);
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [ticket, setTicket] = useState({ subject: '', category: 'Bug', desc: '' });
  const [ticketSent, setTicketSent] = useState(false);

  const applyTheme = (tId) => {
    const t = THEMES[tId];
    if (!t) return;
    setSettings((p) => ({
      ...p,
      appearance: { ...p.appearance, themeId: tId, bgColor: t.bg, primaryAccent: t.accent },
    }));
    showToast(`Applied ${t.name} theme`);
  };

  const saveProfile = (e) => {
    e.preventDefault();
    if (!profileDraft.email.includes('@') || !profileDraft.username.trim()) {
      showToast('Please enter a valid username and email.', 'error');
      return;
    }
    setSettings((p) => ({ ...p, profile: profileDraft }));
    showToast('Profile saved successfully');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-4xl h-[80vh] rounded-3xl border shadow-2xl overflow-hidden flex flex-col md:flex-row ${
          isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#07161b]/95 border-white/15 text-slate-100'
        }`}
      >
        {/* Left Settings Nav */}
        <aside className={`w-full md:w-56 p-3 border-b md:border-b-0 md:border-r shrink-0 overflow-y-auto ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-black/25 border-white/10'}`}>
          <div className="flex items-center justify-between px-2 py-2 mb-2">
            <span className="text-xs font-mono uppercase tracking-wider opacity-70">Settings</span>
            <button onClick={onClose} className="md:hidden p-1 opacity-70 hover:opacity-100"><Icon name="close" /></button>
          </div>
          <div className="flex md:flex-col gap-1 overflow-x-auto">
            {SETTINGS_SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={`text-left px-3 py-2 rounded-xl text-xs whitespace-nowrap transition ${
                  section === s.id
                    ? 'font-semibold'
                    : isLight ? 'hover:bg-slate-200/70 text-slate-700' : 'hover:bg-white/10 text-slate-300'
                }`}
                style={section === s.id ? { backgroundColor: `${activeTheme.accent}26`, color: activeTheme.accent } : undefined}
              >
                {s.label}
              </button>
            ))}
            <button
              onClick={onRequestLogout}
              className="text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 mt-2"
            >
              <Icon name="logout" className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </aside>

        {/* Right Panel */}
        <main className="flex-1 p-5 sm:p-6 overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-current/10">
            <h2 className="text-lg font-bold">{SETTINGS_SECTIONS.find((x) => x.id === section)?.label}</h2>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 transition" aria-label="Close settings">
              <Icon name="close" />
            </button>
          </div>

          {section === 'profile' && (
            <form onSubmit={saveProfile} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="opacity-70">Full Name</span>
                  <input value={profileDraft.fullName} onChange={(e) => setProfileDraft({ ...profileDraft, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Username</span>
                  <input value={profileDraft.username} onChange={(e) => setProfileDraft({ ...profileDraft, username: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Email</span>
                  <input value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Role</span>
                  <input value={profileDraft.role} onChange={(e) => setProfileDraft({ ...profileDraft, role: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Location</span>
                  <input value={profileDraft.location} onChange={(e) => setProfileDraft({ ...profileDraft, location: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Time Zone</span>
                  <input value={profileDraft.timezone} onChange={(e) => setProfileDraft({ ...profileDraft, timezone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="opacity-70">Bio</span>
                <textarea rows={3} value={profileDraft.bio} onChange={(e) => setProfileDraft({ ...profileDraft, bio: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
              </label>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="px-4 py-2 rounded-xl font-semibold text-[#040d10]" style={{ backgroundColor: activeTheme.accent }}>Save Changes</button>
                <button type="button" onClick={() => setProfileDraft(settings.profile)} className="px-4 py-2 rounded-xl border border-current/20">Cancel</button>
              </div>
            </form>
          )}

          {section === 'appearance' && (
            <div className="space-y-5">
              <p className="text-xs opacity-75">Select a theme to apply it immediately across the 3D signpost and all workspaces.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.values(THEMES).map((t) => {
                  const selected = settings.appearance.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => applyTheme(t.id)}
                      className={`p-3 rounded-2xl border text-left transition ${selected ? 'ring-2' : 'border-current/15 hover:opacity-90'}`}
                      style={{
                        backgroundColor: t.bg,
                        color: t.mode === 'light' ? '#0f172a' : '#f8fafc',
                        borderColor: selected ? t.accent : undefined,
                      }}
                    >
                      <div className="flex items-center gap-1.5 mb-3">
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.accent }} />
                        <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.secondary }} />
                      </div>
                      <div className="text-xs font-semibold">{t.name}</div>
                      <div className="text-[10px] font-mono opacity-65 capitalize">{t.mode} mode</div>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-current/10 text-xs">
                <span>Font Size</span>
                <select
                  value={settings.appearance.fontSize}
                  onChange={(e) => setSettings((p) => ({ ...p, appearance: { ...p.appearance, fontSize: e.target.value } }))}
                  className="px-3 py-1.5 rounded-xl bg-black/20 border border-current/15"
                >
                  <option>Small</option><option>Medium</option><option>Large</option>
                </select>
              </div>
              <button onClick={() => applyTheme('midnight')} className="px-4 py-2 rounded-xl border border-current/20 text-xs">
                Reset to Default
              </button>
            </div>
          )}

          {section === 'account' && (
            <div className="space-y-5 text-xs">
              <div className="space-y-2.5 p-4 rounded-2xl border border-current/10">
                <h3 className="font-semibold">Change Password</h3>
                <input type="password" placeholder="Current password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                <input type="password" placeholder="New password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                <input type="password" placeholder="Confirm new password" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                <button
                  onClick={() => {
                    if (!pwd.next || pwd.next !== pwd.confirm) return showToast('Passwords do not match', 'error');
                    setPwd({ current: '', next: '', confirm: '' });
                    showToast('Password updated locally');
                  }}
                  className="px-4 py-2 rounded-xl font-semibold text-[#040d10]"
                  style={{ backgroundColor: activeTheme.accent }}
                >
                  Update Password
                </button>
              </div>
              <div className="p-4 rounded-2xl border border-current/10 flex items-center justify-between">
                <div>
                  <div className="font-semibold">Two-Factor Authentication (2FA)</div>
                  <div className="opacity-70">{settings.security.twoFactorEnabled ? 'Enabled (TOTP)' : 'Not enabled'}</div>
                </div>
                <button
                  onClick={() => {
                    setSettings((p) => ({ ...p, security: { ...p.security, twoFactorEnabled: !p.security.twoFactorEnabled } }));
                    showToast('2FA preference updated');
                  }}
                  className="px-3.5 py-1.5 rounded-xl border border-current/20"
                >
                  {settings.security.twoFactorEnabled ? 'Disable' : 'Enable'}
                </button>
              </div>
              <div className="space-y-2">
                <div className="font-semibold">Active Sessions</div>
                {settings.security.sessions.map((s) => (
                  <div key={s.id} className="p-3 rounded-xl border border-current/10 flex items-center justify-between">                    <div>
                      <div className="font-medium">{s.device}</div>
                      <div className="opacity-65">{s.location} • {s.lastActive}</div>
                    </div>
                    {!s.current && (
                      <button
                        onClick={() => setSettings((p) => ({ ...p, security: { ...p.security, sessions: p.security.sessions.filter((x) => x.id !== s.id) } }))}
                        className="text-rose-400 hover:underline"
                      >
                        Sign out
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section === 'notifications' && (
            <div className="space-y-3 text-xs">
              {[
                ['projectUpdates', 'Project updates'],
                ['statusChanges', 'Project status changes'],
                ['deadlines', 'Deadline reminders'],
                ['aiCompleted', 'AI processing completed'],
                ['aiSuggestions', 'AI suggestions available'],
                ['securityAlerts', 'Security notifications'],
                ['dnd', 'Do Not Disturb mode'],
              ].map(([key, label]) => (
                <label key={key} className="flex items-center justify-between p-3 rounded-xl border border-current/10 cursor-pointer">
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.notifications[key])}
                    onChange={(e) => setSettings((p) => ({ ...p, notifications: { ...p.notifications, [key]: e.target.checked } }))}
                    className="accent-cyan-400"
                  />
                </label>
              ))}
            </div>
          )}

          {section === 'ai' && (
            <div className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="opacity-70">AI Response Style</span>
                  <select value={settings.ai.style} onChange={(e) => setSettings((p) => ({ ...p, ai: { ...p.ai, style: e.target.value } }))} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15">
                    <option>Professional</option><option>Concise</option><option>Detailed</option><option>Creative</option><option>Technical</option><option>Beginner-friendly</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="opacity-70">Language Preference</span>
                  <select value={settings.ai.language} onChange={(e) => setSettings((p) => ({ ...p, ai: { ...p.ai, language: e.target.value } }))} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15">
                    <option>English</option><option>Hindi</option><option>Hinglish</option><option>Auto-detect</option>
                  </select>
                </label>
              </div>
              <label className="space-y-1 block">
                <span className="opacity-70">Custom AI Instructions</span>
                <textarea rows={4} value={settings.ai.instructions} onChange={(e) => setSettings((p) => ({ ...p, ai: { ...p.ai, instructions: e.target.value } }))} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
              </label>
              <button onClick={() => showToast('AI preferences saved')} className="px-4 py-2 rounded-xl font-semibold text-[#040d10]" style={{ backgroundColor: activeTheme.accent }}>
                Save Instructions
              </button>
            </div>
          )}

          {section === 'shortcuts' && (
            <div className="space-y-2.5 text-xs">
              {[
                ['Ctrl + /', 'Show keyboard shortcuts'],
                ['Esc', 'Close active workspace or modal'],
                ['G + D', 'Return to 3D Signpost overview'],
                ['Ctrl + S', 'Save current project state'],
              ].map(([keys, desc]) => (
                <div key={keys} className="flex items-center justify-between p-3 rounded-xl border border-current/10">
                  <span>{desc}</span>
                  <kbd className="px-2.5 py-1 rounded-lg bg-black/30 border border-current/20 font-mono text-[11px]">{keys}</kbd>
                </div>
              ))}
            </div>
          )}

          {section === 'archived' && (
            <div className="space-y-3 text-xs">
              {settings.archived.length === 0 ? (
                <p className="opacity-70">No archived items.</p>
              ) : (
                settings.archived.map((item) => (
                  <div key={item.id} className="p-3.5 rounded-xl border border-current/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">{item.name}</div>
                      <div className="opacity-65">{item.type} • Archived {item.archived}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSettings((p) => ({ ...p, archived: p.archived.filter((x) => x.id !== item.id) }));
                          showToast(`Restored ${item.name}`);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-current/20"
                      >
                        Restore
                      </button>
                      <button
                        onClick={() => {
                          setSettings((p) => ({ ...p, archived: p.archived.filter((x) => x.id !== item.id) }));
                          showToast(`Deleted ${item.name}`);
                        }}
                        className="px-2.5 py-1 rounded-lg text-rose-400 border border-rose-400/30"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {section === 'help' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl border border-current/10 space-y-2">
                <h3 className="font-semibold">Contact Support</h3>
                <input placeholder="Subject" value={ticket.subject} onChange={(e) => setTicket({ ...ticket, subject: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                <select value={ticket.category} onChange={(e) => setTicket({ ...ticket, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15">
                  <option>Bug</option><option>Feature Request</option><option>Account & Security</option>
                </select>
                <textarea rows={3} placeholder="Describe the issue..." value={ticket.desc} onChange={(e) => setTicket({ ...ticket, desc: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-black/20 border border-current/15" />
                <button
                  onClick={() => {
                    if (!ticket.subject.trim()) return showToast('Enter a subject first', 'error');
                    setTicketSent(true);
                    showToast('Support ticket submitted');
                  }}
                  className="px-4 py-2 rounded-xl font-semibold text-[#040d10]"
                  style={{ backgroundColor: activeTheme.accent }}
                >
                  Submit Ticket
                </button>
                {ticketSent && <div className="text-emerald-400 font-mono">Ticket received — we will respond shortly.</div>}
              </div>
            </div>
          )}

          {section === 'about' && (
            <div className="space-y-3 text-xs">
              <div className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display', serif", color: activeTheme.accent }}>CLARIVO</div>
              <p className="opacity-85 text-sm">Turn Unclear Ideas Into Clear Project Briefs.</p>
              <div className="p-4 rounded-2xl border border-current/10 space-y-1 font-mono">
                <div>Workspace Mode: Local Browser Demo</div>
                <div>Storage Key: {STORAGE_KEY}</div>
                <div>Modules: 8 Interactive 3D Workspaces</div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN APP COMPONENT                                                         */
/* -------------------------------------------------------------------------- */
export default function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_STATE;
  });

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_SETTINGS;
  });

  const [preloaderPct, setPreloaderPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [activeWs, setActiveWs] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSettingsSection, setActiveSettingsSection] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState('Saved locally');
  const [toast, setToast] = useState(null);
  const closeTimerRef = useRef(null);
  const workspaceScrollRef = useRef(null);

  const activeTheme = THEMES[settings.appearance.themeId] || THEMES.midnight;
  const isLight = activeTheme.mode === 'light';

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSaveStatus('Saved • ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setSaveStatus('Storage full');
    }
  }, [data]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    const t = setInterval(() => {
      setPreloaderPct((p) => {
        const next = p + Math.floor(Math.random() * 18) + 14;
        if (next >= 100) {
          clearInterval(t);
          setTimeout(() => setPreloaderDone(true), 220);
          return 100;
        }
        return next;
      });
    }, 55);
    return () => clearInterval(t);
  }, []);

  const closeWorkspace = useCallback(() => {
    if (!activeWs || isClosing) return;
    setIsClosing(true);
    setIsFlipped(false);
    clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveWs(null);
      setIsClosing(false);
    }, 520);
  }, [activeWs, isClosing]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        if (logoutModalOpen) setLogoutModalOpen(false);
        else if (activeSettingsSection) setActiveSettingsSection(null);
        else if (activeWs) closeWorkspace();
      } else if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setActiveSettingsSection('shortcuts');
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
    setIsClosing(false);
    setDdOpen(false);
    setProfileOpen(false);
    if (workspaceScrollRef.current) workspaceScrollRef.current.scrollTop = 0;
    if (activeWs === id && isFlipped) return;
    if (activeWs && activeWs !== id) {
      setActiveWs(id);
      setIsFlipped(true);
      return;
    }
    setActiveWs(id);
    setIsFlipped(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setIsFlipped(true)));
  }, [activeWs, isFlipped]);

  const activeWsMeta = WORKSPACES.find((w) => w.id === activeWs);

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none sm:select-auto transition-colors duration-300"
      style={{ fontFamily: "'Inter', sans-serif", backgroundColor: settings.appearance.bgColor || activeTheme.bg }}
      onClick={() => { setDdOpen(false); setProfileOpen(false); }}
    >
      {/* Preloader */}
      {!preloaderDone && (
        <div className="fixed inset-0 z-[100] bg-[#040d10] flex flex-col items-center justify-center transition-opacity duration-700" style={{ opacity: preloaderPct === 100 ? 0 : 1 }}>
          <div className="text-4xl sm:text-6xl font-bold tracking-[0.18em] text-[#e2b857]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>CLARIVO</div>
          <div className="text-[11px] font-mono uppercase tracking-[0.26em] text-cyan-300/75 mt-3">3D Project Intelligence Platform</div>
          <div className="w-56 h-[2px] bg-white/10 rounded-full overflow-hidden mt-6">
            <div className="h-full bg-[#e2b857] transition-all duration-150" style={{ width: `${preloaderPct}%` }} />
          </div>
          <div className="text-xs font-mono text-slate-400 mt-3">{String(preloaderPct).padStart(3, '0')}%</div>
        </div>
      )}

      {/* Top Glass Navbar */}
      <header
        className={`fixed top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 p-1.5 rounded-full backdrop-blur-xl border shadow-2xl max-w-[96vw] transition-colors duration-300 ${
          isLight ? 'bg-white/90 border-slate-300 text-slate-900' : 'bg-[#07161b]/80 border-white/10 text-slate-100'
        }`}
      >
        <button
          onClick={closeWorkspace}
          className="px-3 py-1 rounded-full text-xs font-bold tracking-widest"
          style={{ fontFamily: "'Playfair Display', serif", color: activeTheme.accent }}
        >
          CLARIVO
        </button>
        <div className={`h-4 w-px ${isLight ? 'bg-slate-300' : 'bg-white/15'}`} />
        <div className="relative">
          <button
            onClick={(e) => { e.stopPropagation(); setDdOpen((o) => !o); setProfileOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition whitespace-nowrap ${
              isLight ? 'hover:bg-slate-100 text-slate-800' : 'hover:bg-white/10 text-slate-200'
            }`}
          >
            <span>{activeWsMeta ? `${activeWsMeta.num} ${activeWsMeta.short}` : 'Workspaces (08)'}</span>
            <Icon name="chevronDown" className="w-3.5 h-3.5 opacity-75" />
          </button>
          {ddOpen && (
            <div className={`absolute left-1/2 -translate-x-1/2 mt-2 w-64 rounded-2xl backdrop-blur-2xl border p-1.5 shadow-2xl z-50 ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#07161b]/95 border-white/15 text-slate-200'}`}>
              <button onClick={() => { setDdOpen(false); closeWorkspace(); }} className="w-full text-left px-3 py-2 rounded-xl text-xs font-mono hover:bg-black/10" style={{ color: activeTheme.accent }}>
                ← 3D Signpost Overview
              </button>
              <div className="my-1 h-px bg-current/10" />
              {WORKSPACES.map((ws) => (
                <button key={ws.id} onClick={() => openWorkspace(ws.id)} className="w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between hover:bg-black/10">
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[10px]" style={{ color: ws.color }}>{ws.num}</span>
                    <span>{ws.title}</span>
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: ws.color }} />
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Top-Right Profile Avatar & Dropdown */}
      <div className="fixed top-4 right-4 z-50">
        <button
          onClick={(e) => { e.stopPropagation(); setProfileOpen((o) => !o); setDdOpen(false); }}
          className={`flex items-center gap-2.5 p-1 pr-3 rounded-full backdrop-blur-xl border shadow-2xl transition ${
            isLight ? 'bg-white/90 hover:bg-white border-slate-300 text-slate-900' : 'bg-[#07161b]/85 hover:bg-[#0c232b] border-white/15 text-white'
          }`}
          aria-label="Profile & Settings"
        >
          <span className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-[#040d10]" style={{ backgroundColor: activeTheme.accent }}>
            {settings.profile.fullName.slice(0, 1).toUpperCase()}
          </span>
          <span className="hidden sm:inline text-xs font-medium">{settings.profile.fullName.split(' ')[0]}</span>
        </button>

        {profileOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className={`absolute right-0 mt-2 w-56 rounded-2xl backdrop-blur-2xl border p-1.5 shadow-2xl ${
              isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-[#07161b]/95 border-white/15 text-slate-100'
            }`}
          >
            {SETTINGS_SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => { setProfileOpen(false); setActiveSettingsSection(s.id); }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 transition"
              >
                {s.label}
              </button>
            ))}
            <div className="my-1 h-px bg-current/10" />
            <button
              onClick={() => { setProfileOpen(false); setLogoutModalOpen(true); }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
            >
              <Icon name="logout" className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        )}
      </div>

      {/* 3D Signpost Canvas */}
      <div className="fixed inset-0 z-10">
        <Signpost3D
          activeWorkspace={activeWs}
          onOpenWorkspace={openWorkspace}
          projectName={data.project.name}
          themeBg={settings.appearance.bgColor || activeTheme.bg}
          isLightTheme={isLight}
        />
      </div>

      {/* Floating 3D Flip Workspace Card Overlay */}
      {activeWs && activeWsMeta && (
        <div
          className={`fixed inset-0 z-40 flex items-center justify-center lg:justify-end lg:pr-10 xl:pr-14 p-4 sm:p-6 pt-20 transition-colors duration-500 ${isFlipped && !isClosing ? 'bg-black/35 backdrop-blur-[3px]' : 'bg-transparent pointer-events-none'}`}
          style={{ perspective: '1600px' }}
          onClick={(e) => { if (e.target === e.currentTarget) closeWorkspace(); }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[920px] h-[82vh] max-h-[820px]"
            style={{
              transformStyle: 'preserve-3d',
              transform: isFlipped ? 'rotateY(0deg) scale(1)' : 'rotateY(180deg) scale(0.92)',
              transition: 'transform 560ms cubic-bezier(0.22, 1.08, 0.36, 1)',
            }}
          >
            {/* Front Face */}
            <div
              className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-8 text-center shadow-2xl overflow-hidden"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                background: `linear-gradient(145deg, ${activeWsMeta.bgHex}, #040d10)`,
                border: `2px solid ${activeWsMeta.color}`,
              }}
            >
              <div className="w-24 h-24 rounded-2xl flex items-center justify-center font-mono text-4xl font-bold text-[#040d10] shadow-xl mb-6" style={{ backgroundColor: activeWsMeta.color }}>
                {activeWsMeta.num}
              </div>
              <h2 className="text-3xl sm:text-5xl font-bold text-white">{activeWsMeta.title}</h2>
              <p className="text-sm text-slate-300 mt-3 max-w-md">{activeWsMeta.desc}</p>
            </div>
            {/* Back Face */}
            <div
              className="absolute inset-0 rounded-3xl border border-white/15 bg-[#040d10]/94 backdrop-blur-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(0deg)' }}
            >
              <div className="px-4 sm:px-7 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#07161b]/90 shrink-0">
                <div className="flex items-center gap-3.5">
                  <button onClick={closeWorkspace} className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/12 border border-white/15 text-xs font-mono text-slate-100 flex items-center gap-1.5">
                    <Icon name="arrowLeft" className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md border" style={{ color: activeWsMeta.color, borderColor: `${activeWsMeta.color}55` }}>{activeWsMeta.num}</span>
                      <h2 className="text-lg font-bold text-white">{activeWsMeta.title}</h2>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[10px] font-mono text-emerald-300">{saveStatus}</span>
                  <button onClick={manualSave} className="px-3.5 py-1.5 rounded-full text-[#040d10] font-semibold text-xs flex items-center gap-1.5" style={{ backgroundColor: activeTheme.accent }}>
                    <Icon name="save" className="w-3.5 h-3.5" /><span>Save</span>
                  </button>
                </div>
              </div>
              <div ref={workspaceScrollRef} key={activeWs} className="flex-1 p-5 sm:p-6 overflow-y-auto w-full">
                {activeWs === 'ai' && <WorkspaceAI data={data} setData={setData} logActivity={logActivity} showToast={showToast} onJump={openWorkspace} />}
                {activeWs === 'requirements' && <WorkspaceRequirements data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'client' && <WorkspaceClient data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'brief' && <WorkspaceBrief data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'scope' && <WorkspaceScope data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'tasks' && <WorkspaceTasks data={data} setData={setData} logActivity={logActivity} showToast={showToast} />}
                {activeWs === 'export' && <WorkspaceExport data={data} showToast={showToast} />}
                {activeWs === 'analytics' && <WorkspaceAnalytics data={data} />}
              </div>
            </div>
          </div>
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
    if (!data.rawRequestText.trim()) return showToast('Please enter a project request.', 'error');
    const res = runHeuristicAnalysis(data.rawRequestText);
    setAnalysis(res);
    logActivity('01 AI INTELLIGENCE', `Ran local heuristic analysis (${res.sentenceCount} sentences)`);
    showToast('Heuristic analysis updated');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-400/30">
        <span className="text-xs text-cyan-200"><strong>Local Heuristic Demo Mode</strong> — Analysis derives directly from your text.</span>
        <button onClick={handleAnalyze} className="px-4 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-[#040d10] font-semibold text-xs">Analyze Request</button>
      </div>
      <textarea
        value={data.rawRequestText}
        onChange={(e) => setData((p) => ({ ...p, rawRequestText: e.target.value }))}
        rows={8}
        className="w-full rounded-xl bg-black/40 border border-white/10 p-3.5 text-sm text-slate-100"
      />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Objectives</div><div className="text-2xl font-bold text-cyan-300">{analysis.objectives.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Features</div><div className="text-2xl font-bold text-emerald-300">{analysis.features.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Contradictions</div><div className="text-2xl font-bold text-rose-300">{analysis.contradictions.length}</div></div>
        <div className="p-3.5 rounded-xl bg-white/[0.04] border border-white/10"><div className="text-slate-400">Vague Flags</div><div className="text-2xl font-bold text-amber-300">{analysis.vagueHits.length}</div></div>
      </div>
      <button onClick={() => onJump('requirements')} className="text-xs font-mono text-cyan-300 hover:underline">Open 02 Requirements →</button>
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
                <td className="p-3"><StatusBadge status={r.status} /></td>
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
        {data.questions.map((q) => (
          <div key={q.id} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
            <div className="flex justify-between"><span className="font-mono text-[#e2b857]">{q.id}</span><StatusBadge status={q.status} /></div>
            <div className="font-medium text-white">{q.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* WORKSPACE 04 — BRIEF STUDIO                                                */
/* -------------------------------------------------------------------------- */
function WorkspaceBrief({ data, setData }) {
  const [activeSec, setActiveSec] = useState(BRIEF_SECTION_KEYS[0]);
  return (
    <div className="grid md:grid-cols-3 gap-4 text-xs">
      <div className="space-y-1 max-h-[60vh] overflow-y-auto">
        {BRIEF_SECTION_KEYS.map((sec) => (
          <button key={sec} onClick={() => setActiveSec(sec)} className={`w-full text-left px-3 py-2 rounded-xl ${activeSec === sec ? 'bg-[#e2b857]/20 text-[#e2b857]' : 'hover:bg-white/5 text-slate-300'}`}>
            {sec}
          </button>
        ))}
      </div>
      <div className="md:col-span-2">
        <h3 className="font-bold text-sm text-white mb-2">{activeSec}</h3>
        <textarea
          value={data.briefSections[activeSec] || ''}
          onChange={(e) => setData((p) => ({ ...p, briefSections: { ...p.briefSections, [activeSec]: e.target.value } }))}
          rows={14}
          className="w-full rounded-xl bg-black/40 border border-white/10 p-3.5 font-mono text-slate-100"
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
  return (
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