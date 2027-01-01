import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as THREEJS from 'three';

/* -------------------------------------------------------------------------- */
/* CONSTANTS & DESIGN TOKENS                                                  */
/* -------------------------------------------------------------------------- */
const STORAGE_KEY = 'clarivo_platform_v1';
const SETTINGS_KEY = 'clarivo_settings_v1';
const AUTH_KEY = 'clarivo_auth_v1';

const WORKSPACES = [
  { id: 'ai', num: '01', title: 'AI INTELLIGENCE', short: 'AI Analysis', color: '#00f5ff', bgHex: '#063b4d', borderHex: '#67e8f9', desc: 'Heuristic request analyzer, extraction & clarification engine' },
  { id: 'requirements', num: '02', title: 'REQUIREMENTS', short: 'Requirements', color: '#2eff9b', bgHex: '#07472c', borderHex: '#6ee7b7', desc: 'Requirement management board, duplicate & conflict detection' },
  { id: 'client', num: '03', title: 'CLIENT ZONE', short: 'Client Zone', color: '#ffd000', bgHex: '#4d3604', borderHex: '#fde047', desc: 'Client communication, Q&A triage & response conversion' },
  { id: 'brief', num: '04', title: 'BRIEF STUDIO', short: 'Brief Studio', color: '#ff9d00', bgHex: '#4f2804', borderHex: '#fdba74', desc: 'Editable 14-section project brief generator & version history' },
  { id: 'scope', num: '05', title: 'SCOPE LAB', short: 'Scope Lab', color: '#38bdf8', bgHex: '#07355c', borderHex: '#7dd3fc', desc: 'Scope intelligence, dependencies, creep alerts & SRS outline' },
  { id: 'tasks', num: '06', title: 'TASK STATION', short: 'Task Station', color: '#facc15', bgHex: '#4a3505', borderHex: '#fef08a', desc: 'Deliverables, Kanban board, subtasks & milestone tracking' },
  { id: 'export', num: '07', title: 'EXPORT HUB', short: 'Export Hub', color: '#34d399', bgHex: '#084735', borderHex: '#a7f3d0', desc: 'Real Blob downloads for briefs, CSVs, SRS & print-to-PDF' },
  { id: 'analytics', num: '08', title: 'ANALYTICS', short: 'Analytics', color: '#ff4d6d', bgHex: '#4d0d1d', borderHex: '#fda4af', desc: 'Live KPI intelligence, SVG charts & audit activity log' },
];

const BOARD_PALETTES = {
  ai: { top: '#C9FFF8', bottom: '#56E7D7', ink: '#052E32', muted: '#174C50', edge: '#00A99A', badge: '#07534E', glow: '#42FFF0' },
  requirements: { top: '#E0FFAF', bottom: '#A9F36B', ink: '#18340D', muted: '#365723', edge: '#61B52D', badge: '#315E18', glow: '#B8FF62' },
  client: { top: '#FFF0A6', bottom: '#FFD14F', ink: '#493006', muted: '#6A4B12', edge: '#D28A00', badge: '#78500B', glow: '#FFE66B' },
  brief: { top: '#FFD2AF', bottom: '#FF9B68', ink: '#4B200D', muted: '#74391F', edge: '#E2672C', badge: '#873B19', glow: '#FFB17D' },
  scope: { top: '#C8E8FF', bottom: '#79C5FF', ink: '#0A2D4D', muted: '#254E70', edge: '#1689D4', badge: '#15558A', glow: '#80D2FF' },
  tasks: { top: '#FFF5A6', bottom: '#FFDA4D', ink: '#403307', muted: '#6A5710', edge: '#C18A00', badge: '#785708', glow: '#FFE96B' },
  export: { top: '#C8FFE8', bottom: '#61E8B7', ink: '#08382B', muted: '#285B47', edge: '#159A72', badge: '#105B45', glow: '#7DFFD0' },
  analytics: { top: '#FFD3E2', bottom: '#FF91B7', ink: '#4B1830', muted: '#74324B', edge: '#CF3D78', badge: '#802A4E', glow: '#FF9EC4' },
};
const BOARD_DESCRIPTIONS = {
  ai: 'SMART REQUEST ANALYSIS',
  requirements: 'CAPTURE  •  CLARIFY  •  CONFIRM',
  client: 'CLIENT MESSAGES & DECISIONS',
  brief: 'BUILD A CLEAR PROJECT BRIEF',
  scope: 'FEATURES  •  DEPENDENCIES  •  SRS',
  tasks: 'DELIVERABLES & MILESTONES',
  export: 'DOWNLOAD BRIEFS  •  CSV  •  PDF',
  analytics: 'PROJECT INSIGHTS & ACTIVITY',
};

const THEMES = {
  midnight: { id: 'midnight', name: 'Midnight Navy', bg: '#030812', accent: '#e2b857', secondary: '#22d3ee', mode: 'dark' },
  dark: { id: 'dark', name: 'Premium Dark', bg: '#09090b', accent: '#f4d28b', secondary: '#a1a1aa', mode: 'dark' },
  light: { id: 'light', name: 'Light Minimal', bg: '#f1f5f9', accent: '#0f766e', secondary: '#0284c7', mode: 'light' },
  teal: { id: 'teal', name: 'Ocean Teal', bg: '#041217', accent: '#2dd4bf', secondary: '#38bdf8', mode: 'dark' },
  graphite: { id: 'graphite', name: 'Graphite', bg: '#111318', accent: '#cbd5e1', secondary: '#94a3b8', mode: 'dark' },
  aurora: { id: 'aurora', name: 'Aurora', bg: '#060918', accent: '#a78bfa', secondary: '#2dd4bf', mode: 'dark' },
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
  appearance: { themeId: 'midnight', bgColor: '' },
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

/* -------------------------------------------------------------------------- */
/* 3D SIGNPOST SCENE COMPONENT (Three.js r128)                                */
/* -------------------------------------------------------------------------- */
function Signpost3D({ activeWorkspace, onOpenWorkspace, projectName, themeBg = '#030812', isLightTheme = false }) {
  const containerRef = useRef(null);
  const activeWsRef = useRef(activeWorkspace);
  const themeBgRef = useRef(themeBg);
  const sceneRefs = useRef(null);
  const [threeReady] = useState(true);
  const [hoverInfo, setHoverInfo] = useState(null);
  const hoverPillRef = useRef(null);

  useEffect(() => {
    activeWsRef.current = activeWorkspace;
  }, [activeWorkspace]);

  useEffect(() => {
    themeBgRef.current = themeBg;
    if (sceneRefs.current) {
      const { scene, THREE } = sceneRefs.current;
      scene.background = new THREE.Color(themeBg);
      if (scene.fog) scene.fog.color.set(themeBg);
    }
  }, [themeBg]);



  useEffect(() => {
    if (!threeReady || !containerRef.current) return;
    const THREE = THREEJS;
    const el = containerRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050506');
    scene.fog = new THREE.FogExp2('#080708', 0.022);
    sceneRefs.current = { scene, THREE };

    const camera = new THREE.PerspectiveCamera(45, (el.clientWidth || window.innerWidth) / (el.clientHeight || window.innerHeight), 0.1, 100);
    camera.position.set(0.15, 1.35, 12.5);

    // Cinematic street-photography lighting: warm key, soft neutral fill and cool edge separation.
    scene.add(new THREE.AmbientLight('#e9e0d7', 0.36));
    const keyLight = new THREE.DirectionalLight('#ffe4c1', 2.05);
    keyLight.position.set(7, 10, 9);
    scene.add(keyLight);
    const coolRim = new THREE.DirectionalLight('#9aa8c4', 0.78);
    coolRim.position.set(-9, 5, -7);
    scene.add(coolRim);

    const warmSpot = new THREE.SpotLight('#ffd09a', 18, 34, Math.PI / 5, 0.72, 1.25);
    warmSpot.position.set(5.5, 8.5, 8);
    warmSpot.target.position.set(0, 0, 0);
    scene.add(warmSpot, warmSpot.target);

    const edgeSpot = new THREE.SpotLight('#aab8d4', 8, 30, Math.PI / 4.5, 0.78, 1.35);
    edgeSpot.position.set(-8, 5.5, -4.5);
    edgeSpot.target.position.set(0, 0.5, 0);
    scene.add(edgeSpot, edgeSpot.target);

    const amberBounce = new THREE.PointLight('#ffb875', 0.85, 18, 2);
    amberBounce.position.set(-5, 1.8, 4);
    scene.add(amberBounce);

    const rootGroup = new THREE.Group();
    const getSceneScale = () => (window.innerWidth >= 1024 ? 1.34 : 1.0);
    rootGroup.scale.setScalar(getSceneScale());
    scene.add(rootGroup);

    // Central pole + gold collars
    const poleMat = new THREE.MeshStandardMaterial({ color: '#1f2d33', metalness: 0.85, roughness: 0.32 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 15, 24), poleMat);
    pole.position.y = 0.2;
    rootGroup.add(pole);

    const collarMat = new THREE.MeshStandardMaterial({
      color: '#d8b568',
      metalness: 0.96,
      roughness: 0.2,
      emissive: '#4a3210',
      emissiveIntensity: 0.12,
    });
    const collarEdgeMat = new THREE.MeshStandardMaterial({
      color: '#f1d99b',
      metalness: 0.92,
      roughness: 0.16,
    });

    for (let y = -3.6; y <= 4.2; y += 1.05) {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.178, 0.178, 0.075, 32, 1, false),
        collarMat
      );
      collar.position.y = y;
      rootGroup.add(collar);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.181, 0.018, 10, 36),
        collarEdgeMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y + 0.046;
      rootGroup.add(ring);

      const lowerRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.181, 0.012, 8, 36),
        collarEdgeMat
      );
      lowerRing.rotation.x = Math.PI / 2;
      lowerRing.position.y = y - 0.046;
      rootGroup.add(lowerRing);
    }

    // A fine champagne-gold helix gives the central rod a crafted, machined finish.
    const helixPoints = [];
    const helixSegments = 560;
    for (let i = 0; i <= helixSegments; i++) {
      const progress = i / helixSegments;
      const angle = progress * Math.PI * 2 * 10;
      const y = -7.22 + progress * 14.88;
      helixPoints.push(new THREE.Vector3(
        Math.cos(angle) * 0.166,
        y,
        Math.sin(angle) * 0.166
      ));
    }
    const rodHelix = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPoints), helixSegments, 0.012, 6, false),
      new THREE.MeshStandardMaterial({
        color: '#c6a45f',
        metalness: 0.96,
        roughness: 0.24,
        emissive: '#4d3514',
        emissiveIntensity: 0.16,
      })
    );
    rootGroup.add(rodHelix);

    // Subtle front-facing rivets add a measured ornamental rhythm to the post.
    const rivetGeometry = new THREE.SphereGeometry(0.026, 12, 10);
    const rivetMat = new THREE.MeshStandardMaterial({
      color: '#f0d89b',
      metalness: 0.9,
      roughness: 0.18,
      emissive: '#765322',
      emissiveIntensity: 0.12,
    });
    for (let y = -6.8; y <= 7.2; y += 0.52) {
      const rivet = new THREE.Mesh(rivetGeometry, rivetMat);
      rivet.position.set(0, y, 0.17);
      rootGroup.add(rivet);
    }

    // Polished finial caps the upper end of the post.
    const finialStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.16, 0.22, 24),
      collarMat
    );
    finialStem.position.y = 7.72;
    rootGroup.add(finialStem);
    const finial = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 24, 18),
      collarEdgeMat
    );
    finial.position.y = 7.88;
    rootGroup.add(finial);

    // Concentric base rings
    const baseGold = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.22, 64),
      new THREE.MeshBasicMaterial({ color: '#e2b857', side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    baseGold.rotation.x = -Math.PI / 2;
    baseGold.position.y = -4.2;
    rootGroup.add(baseGold);

    const baseCyan = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 3.29, 64),
      new THREE.MeshBasicMaterial({ color: '#22d3ee', side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
    );
    baseCyan.rotation.x = -Math.PI / 2;
    baseCyan.position.y = -4.22;
    rootGroup.add(baseCyan);

    // Pointed arrow board geometry
    const makeArrowGeometry = (dir = 1) => {
      const w = 1.65;
      const tip = 0.52;
      const h = 0.38;
      const shape = new THREE.Shape();
      if (dir >= 0) {
        shape.moveTo(-w, -h);
        shape.lineTo(w, -h);
        shape.lineTo(w + tip, 0);
        shape.lineTo(w, h);
        shape.lineTo(-w, h);
      } else {
        shape.moveTo(w, -h);
        shape.lineTo(-w, -h);
        shape.lineTo(-w - tip, 0);
        shape.lineTo(-w, h);
        shape.lineTo(w, h);
      }
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
      geo.center();
      return geo;
    };

    const makeBoardTex = (ws) => {
      const palette = BOARD_PALETTES[ws.id] || BOARD_PALETTES.ai;
      const c = document.createElement('canvas');
      c.width = 1280;
      c.height = 280;
      const ctx = c.getContext('2d');

      // Coloured enamel face with a controlled highlight and deeper lower edge.
      const bg = ctx.createLinearGradient(0, 0, c.width, c.height);
      bg.addColorStop(0, palette.top);
      bg.addColorStop(0.52, palette.top);
      bg.addColorStop(1, palette.bottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);

      const sheen = ctx.createLinearGradient(0, 0, 0, c.height);
      sheen.addColorStop(0, 'rgba(255,255,255,0.34)');
      sheen.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      sheen.addColorStop(1, 'rgba(12,28,35,0.08)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, c.width, c.height);

      // Two clean pinstripes frame the sign without competing with its words.
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, c.width - 32, c.height - 32);
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2;
      ctx.strokeRect(29, 29, c.width - 58, c.height - 58);

      // Dark enamel number plate.
      ctx.fillStyle = palette.badge;
      ctx.fillRect(48, 48, 174, c.height - 96);
      ctx.strokeStyle = palette.edge;
      ctx.lineWidth = 3;
      ctx.strokeRect(48, 48, 174, c.height - 96);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFDF5';
      ctx.font = '800 86px "JetBrains Mono", monospace';
      ctx.fillText(ws.num, 135, 140);

      // Vertical signature stripe separates the number from the information.
      ctx.fillStyle = palette.edge;
      ctx.fillRect(245, 54, 6, 172);

      // Typographic hierarchy with deep ink and clean, sharp edges.
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = palette.edge;
      ctx.font = '800 17px "JetBrains Mono", monospace';
      ctx.fillText('CLARIVO  /  PROJECT WORKSPACE', 280, 66);

      ctx.fillStyle = palette.edge;
      ctx.font = '900 18px "JetBrains Mono", monospace';
      ctx.fillText('CLARIVO  /  WORKSPACE', 280, 64);

      ctx.fillStyle = palette.ink;
      let titleSize = 92;
      ctx.font = `900 ${titleSize}px "Space Grotesk", "Inter", sans-serif`;
      while (ctx.measureText(ws.title).width > 865 && titleSize > 64) {
        titleSize -= 2;
        ctx.font = `900 ${titleSize}px "Space Grotesk", "Inter", sans-serif`;
      }
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeText(ws.title, 278, 153);
      ctx.fillText(ws.title, 278, 153);

      ctx.fillStyle = palette.muted;
      const boardDescription = BOARD_DESCRIPTIONS[ws.id] || ws.desc;
      let descSize = 32;
      ctx.font = `800 ${descSize}px "Inter", sans-serif`;
      while (ctx.measureText(boardDescription).width > 860 && descSize > 24) {
        descSize -= 1;
        ctx.font = `800 ${descSize}px "Inter", sans-serif`;
      }
      ctx.fillText(boardDescription, 281, 210);

      // Compact footer label anchors the composition.
      ctx.fillStyle = palette.edge;
      ctx.fillRect(281, 228, 112, 5);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.badge;
      ctx.font = '800 16px "JetBrains Mono", monospace';
      ctx.fillText('EXPLORE  ↗', 1210, 237);

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    };

    // A narrow translucent glint sweeps across the board only while hovered.
    const shineCanvas = document.createElement('canvas');
    shineCanvas.width = 256;
    shineCanvas.height = 256;
    const shineCtx = shineCanvas.getContext('2d');
    const shineGradient = shineCtx.createLinearGradient(0, 0, 256, 0);
    shineGradient.addColorStop(0, 'rgba(255,255,255,0)');
    shineGradient.addColorStop(0.3, 'rgba(255,255,255,0.06)');
    shineGradient.addColorStop(0.5, 'rgba(255,255,255,0.82)');
    shineGradient.addColorStop(0.7, 'rgba(255,255,255,0.06)');
    shineGradient.addColorStop(1, 'rgba(255,255,255,0)');
    shineCtx.fillStyle = shineGradient;
    shineCtx.fillRect(0, 0, 256, 256);
    const shineTexture = new THREE.CanvasTexture(shineCanvas);
    shineTexture.colorSpace = THREE.SRGBColorSpace;

    const boards = [];
    WORKSPACES.forEach((ws, idx) => {
      const yPos = 3.2 - idx * 0.96;
      const angle = idx * 0.78 - 0.35;
      const offset = idx % 2 === 0 ? 1.88 : -1.88;

      const boardGroup = new THREE.Group();
      boardGroup.position.set(0, yPos, 0);
      boardGroup.rotation.y = angle;

      const visualGroup = new THREE.Group();
      visualGroup.position.x = offset;
      boardGroup.add(visualGroup);

      const tex = makeBoardTex(ws);
      const boardPalette = BOARD_PALETTES[ws.id] || BOARD_PALETTES.ai;
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.3,
        metalness: 0.06,
      });
      const sideMat = new THREE.MeshStandardMaterial({
        color: boardPalette.badge,
        emissive: boardPalette.edge,
        emissiveIntensity: 0.12,
        metalness: 0.5,
        roughness: 0.28,
      });

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(4.25, 0.92, 0.13),
        [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]
      );
      mesh.position.x = 0;
      mesh.userData = { workspace: ws, baseY: yPos, baseRotY: angle, phase: idx * 0.85 };
      visualGroup.add(mesh);

      // Fine glowing outline, independent from the printed face.
      const neonFrame = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(4.48, 1.12, 0.1)),
        new THREE.LineBasicMaterial({ color: boardPalette.glow, transparent: true, opacity: 0.5 })
      );
      neonFrame.position.set(0, 0, -0.075);
      visualGroup.add(neonFrame);

      // Holographic orbit system: twin elliptical energy rings around the sign.
      const haloGroup = new THREE.Group();
      haloGroup.position.set(0, 0, -0.16);
      visualGroup.add(haloGroup);

      const haloOuter = new THREE.Mesh(
        new THREE.TorusGeometry(1.55, 0.012, 8, 112),
        new THREE.MeshBasicMaterial({ color: boardPalette.glow, transparent: true, opacity: 0.12, depthWrite: false })
      );
      haloOuter.scale.set(1.43, 0.56, 1);
      haloGroup.add(haloOuter);

      const haloInner = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.007, 8, 112),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.08, depthWrite: false })
      );
      haloInner.scale.set(1.43, 0.56, 1);
      haloInner.rotation.z = Math.PI / 2.8;
      haloGroup.add(haloInner);

      // Orbiting holo-nodes light up in sequence on hover.
      const orbitDots = [];
      for (let dotIndex = 0; dotIndex < 4; dotIndex++) {
        const dotMaterial = new THREE.MeshBasicMaterial({
          color: dotIndex % 2 === 0 ? boardPalette.glow : '#FFFFFF',
          transparent: true,
          opacity: 0.08,
        });
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), dotMaterial);
        haloGroup.add(dot);
        orbitDots.push(dot);
      }

      // Expanding activation ripples pulse behind the board.
      const rippleRings = [0, 1].map((ringIndex) => {
        const ripple = new THREE.Mesh(
          new THREE.RingGeometry(0.92, 1, 72),
          new THREE.MeshBasicMaterial({
            color: boardPalette.glow,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        ripple.position.z = -0.015 - ringIndex * 0.008;
        haloGroup.add(ripple);
        return ripple;
      });

      // Local coloured key light makes every enamel sign visibly glow in the 3D scene.
      const boardLight = new THREE.PointLight(boardPalette.glow, 0.95, 5.2, 1.8);
      boardLight.position.set(0, 0.05, 0.9);
      visualGroup.add(boardLight);

      // Two tiny luminous markers make the top edge read like an illuminated sign.
      const markerMaterial = new THREE.MeshBasicMaterial({ color: boardPalette.glow });
      const markerGeometry = new THREE.SphereGeometry(0.035, 10, 10);
      [-1.98, 1.98].forEach((x) => {
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.set(x, 0.48, 0.09);
        visualGroup.add(marker);
      });

      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.15), poleMat);
      bracket.position.x = offset > 0 ? 0.16 : -0.16;
      boardGroup.add(bracket);

      rootGroup.add(boardGroup);
      boards.push(mesh);

      // Fine animated perimeter tracing and a travelling spark.
      const bw = 2.15;
      const bh = 0.48;
      const segs = 20;
      const basePts = [];
      for (let i = 0; i <= segs; i++) {
        basePts.push(new THREE.Vector3(-bw + (2 * bw * i) / segs, bh, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(bw, bh - (2 * bh * i) / segs, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(bw - (2 * bw * i) / segs, -bh, 0.078));
      }
      for (let i = 1; i <= segs; i++) {
        basePts.push(new THREE.Vector3(-bw, -bh + (2 * bh * i) / segs, 0.078));
      }
      const pulseGeo = new THREE.BufferGeometry().setFromPoints(basePts.map((p) => p.clone()));
      const pulseMat = new THREE.LineBasicMaterial({
        color: boardPalette.glow,
        transparent: true,
        opacity: 0.68,
      });
      const pulseLine = new THREE.Line(pulseGeo, pulseMat);
      pulseLine.position.x = 0;
      visualGroup.add(pulseLine);

      const shineMat = new THREE.MeshBasicMaterial({
        map: shineTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const shine = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.02), shineMat);
      shine.position.set(-2.45, 0, 0.086);
      shine.visible = false;
      shine.renderOrder = 4;
      visualGroup.add(shine);

      // Traveling electric spark node along the perimeter
      const sparkGeo = new THREE.SphereGeometry(0.055, 12, 12);
      const sparkMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
      sparkMesh.position.copy(basePts[0]);
      visualGroup.add(sparkMesh);

      mesh.userData.pulse = { visualGroup, line: pulseLine, basePts, neonFrame, shine, spark: sparkMesh, boardLight, haloGroup, haloOuter, haloInner, orbitDots, rippleRings, offset: 0, pointerX: 0, pointerY: 0 };
    });

    // Ambient dust particles
    const pCount = 260;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 24;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 24;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: '#d7b98f', size: 0.04, transparent: true, opacity: 0.26 }));
    scene.add(dust);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0;
    let targetCamY = 1.35;
    let targetDist = 11.8;
    let hoveredMesh = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const scaleVec = new THREE.Vector3();

    const onPointerDown = (e) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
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
        prevX = e.clientX;
        prevY = e.clientY;
        return;
      }

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(boards, false);
      if (hits.length > 0) {
        hoveredMesh = hits[0].object;
        const activePulse = hoveredMesh.userData?.pulse;
        const localHit = hoveredMesh.worldToLocal(hits[0].point.clone());
        if (activePulse) {
          activePulse.pointerX = Math.max(-1, Math.min(1, localHit.x / 2.125));
          activePulse.pointerY = Math.max(-1, Math.min(1, localHit.y / 0.46));
        }
        setHoverInfo(hoveredMesh.userData.workspace);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredMesh?.userData?.pulse) {
          hoveredMesh.userData.pulse.pointerX = 0;
          hoveredMesh.userData.pulse.pointerY = 0;
        }
        hoveredMesh = null;
        setHoverInfo(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = () => { isDragging = false; };
    const onClick = (e) => {
      if (e.target !== renderer.domElement) return;
      if (hoveredMesh && hoveredMesh.userData?.workspace) {
        onOpenWorkspace(hoveredMesh.userData.workspace.id);
      }
    };
    const onWheel = (e) => {
      if (e.target !== renderer.domElement) return;
      targetDist = Math.max(7.2, Math.min(16.5, targetDist + e.deltaY * 0.006));
      targetRotY += e.deltaY * 0.0012;
    };
    const onResize = () => {
      rootGroup.scale.setScalar(getSceneScale());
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
      const t = clock.getElapsedTime();
      const currentActiveId = activeWsRef.current;
      const isDesktop = window.innerWidth >= 1024;

      const cinematicIdle = !isDragging && !hoveredMesh && !currentActiveId;
      if (!isDragging && !hoveredMesh) {
        targetRotY += currentActiveId ? 0.00035 : 0.00072;
      }

      const desiredGroupX = currentActiveId ? (isDesktop ? -3.8 : 0) : 0;
      rootGroup.position.x += (desiredGroupX - rootGroup.position.x) * 0.06;
      rootGroup.rotation.y += (targetRotY - rootGroup.rotation.y) * 0.045;
      const gentleSway = cinematicIdle ? Math.sin(t * 0.21) * 0.009 : 0;
      rootGroup.rotation.x += (gentleSway - rootGroup.rotation.x) * 0.025;

      // A slow, almost imperceptible camera orbit and dolly give the signpost a filmed-in-3D feel.
      const orbitX = cinematicIdle ? Math.sin(t * 0.16) * 0.46 : 0;
      const cameraDriftY = cinematicIdle ? Math.sin(t * 0.13) * 0.16 : 0;
      const cameraDolly = cinematicIdle ? Math.sin(t * 0.11 + 0.7) * 0.28 : 0;
      camera.position.x += (orbitX - camera.position.x) * 0.025;
      camera.position.y += (targetCamY + cameraDriftY - camera.position.y) * 0.035;
      const desiredDist = currentActiveId ? (isDesktop ? 13.0 : 12.6) : targetDist + cameraDolly;
      camera.position.z += (desiredDist - camera.position.z) * 0.035;
      const lookX = currentActiveId && isDesktop ? -1.4 : cinematicIdle ? Math.sin(t * 0.15) * 0.12 : 0;
      const lookY = 0.2 + (cinematicIdle ? Math.sin(t * 0.12) * 0.09 : 0);
      camera.lookAt(lookX, lookY, 0);

      dust.rotation.y = t * 0.015;
      baseGold.rotation.z = t * 0.15;
      baseCyan.rotation.z = -t * 0.12;

      boards.forEach((b, idx) => {
        const isActive = b.userData?.workspace?.id === currentActiveId;
        const isHovered = b === hoveredMesh;
        const pulse = b.userData.pulse;
        const visual = pulse?.visualGroup;

        // Premium magnetic hover: spring scale + a cursor-following 3D card tilt.
        const pointerX = pulse?.pointerX || 0;
        const pointerY = pulse?.pointerY || 0;
        const targetScale = isHovered ? 1.62 + Math.sin(t * 8.2 + idx) * 0.022 : isActive ? 1.08 : 1;
        scaleVec.set(targetScale, targetScale, targetScale);
        if (visual) {
          visual.scale.lerp(scaleVec, isHovered ? 0.22 : 0.1);
          visual.position.z += ((isHovered ? 0.62 : 0) - visual.position.z) * (isHovered ? 0.24 : 0.11);
          visual.rotation.z += ((isHovered ? -pointerX * 0.045 : 0) - visual.rotation.z) * 0.14;
          visual.rotation.x += ((isHovered ? pointerY * 0.13 : 0) - visual.rotation.x) * 0.14;
          visual.rotation.y += ((isHovered ? -pointerX * 0.19 : 0) - visual.rotation.y) * 0.14;
        }

        // The post floats gently while the sign itself remains the visual focus.
        const boardRoot = visual?.parent;
        if (boardRoot && b.userData?.baseY !== undefined) {
          const floatOffset = Math.sin(t * 1.65 + (b.userData.phase || idx)) * (isHovered ? 0.085 : 0.035);
          boardRoot.position.y += (b.userData.baseY + floatOffset - boardRoot.position.y) * 0.1;
        }

        const face = b.material[4] || b.material[0];
        if (face) {
          face.emissive.set('#ffffff');
          face.emissiveIntensity = isHovered ? 0.12 : isActive ? 0.055 : 0.018;
        }

        if (pulse?.boardLight) {
          pulse.boardLight.intensity = isHovered
            ? 3.8 + Math.sin(t * 10 + idx) * 0.3
            : isActive ? 1.3 : 0.72;
          pulse.boardLight.distance = isHovered ? 7.2 : 5.2;
          pulse.boardLight.position.x += ((isHovered ? pointerX * 1.45 : 0) - pulse.boardLight.position.x) * 0.2;
          pulse.boardLight.position.y += ((isHovered ? pointerY * 0.34 : 0.05) - pulse.boardLight.position.y) * 0.2;
        }

        if (pulse?.neonFrame?.material) {
          pulse.neonFrame.material.opacity = isHovered
            ? 0.95 + Math.sin(t * 9 + idx) * 0.05
            : isActive ? 0.68 : 0.38;
        }

        // Hover activation sequence: orbital halo, travelling nodes and expanding ripples.
        if (pulse?.haloGroup) {
          const targetHaloScale = isHovered ? 1.08 : 0.94;
          const currentHaloScale = pulse.haloGroup.scale.x;
          pulse.haloGroup.scale.setScalar(currentHaloScale + (targetHaloScale - currentHaloScale) * 0.12);
          pulse.haloGroup.rotation.z = isHovered
            ? Math.sin(t * 1.2 + idx) * 0.11
            : Math.sin(t * 0.2 + idx) * 0.018;

          if (pulse.haloOuter?.material) {
            pulse.haloOuter.material.opacity = isHovered ? 0.82 + Math.sin(t * 6 + idx) * 0.12 : 0.12;
            pulse.haloOuter.rotation.z = t * (isHovered ? 0.38 : 0.045);
          }
          if (pulse.haloInner?.material) {
            pulse.haloInner.material.opacity = isHovered ? 0.48 : 0.08;
            pulse.haloInner.rotation.z = Math.PI / 2.8 - t * (isHovered ? 0.62 : 0.025);
          }

          pulse.orbitDots?.forEach((dot, dotIndex) => {
            const angle = t * (isHovered ? 1.8 : 0.32) + (dotIndex / 4) * Math.PI * 2 + idx * 0.4;
            dot.position.set(Math.cos(angle) * 2.45, Math.sin(angle) * 0.68, -0.02);
            const dotScale = isHovered ? 1.5 + Math.sin(t * 8 + dotIndex) * 0.35 : 0.7;
            dot.scale.setScalar(dotScale);
            dot.material.opacity = isHovered ? 0.95 : 0.08;
          });

          pulse.rippleRings?.forEach((ripple, rippleIndex) => {
            const phase = (t * 0.72 + rippleIndex * 0.5 + idx * 0.07) % 1;
            const expansion = isHovered ? 1 + phase * 0.42 : 0.88;
            ripple.scale.set(2.32 * expansion, 0.68 * expansion, 1);
            ripple.material.opacity = isHovered ? (1 - phase) * 0.58 : 0;
          });
        }

        if (pulse?.line?.geometry) {
          const posAttr = pulse.line.geometry.attributes.position;
          const amp = isHovered ? 0.065 : isActive ? 0.022 : 0.008;
          const speed = isHovered ? 23 : isActive ? 10 : 5;
          for (let i = 0; i < posAttr.count; i++) {
            const bp = pulse.basePts[i];
            const jitter = Math.sin(t * speed + i * 1.55 + idx) * amp;
            posAttr.setXYZ(i, bp.x + jitter * 0.25, bp.y + jitter, bp.z);
          }
          posAttr.needsUpdate = true;
          pulse.line.material.opacity = isHovered ? 1 : isActive ? 0.84 : 0.58;
        }

        // A soft white glint travels across the enamel face while the pointer is over it.
        if (pulse?.shine) {
          pulse.shine.visible = isHovered;
          if (isHovered) {
            const sweep = (t * 1.05 + idx * 0.13) % 1;
            pulse.shine.position.x = -2.7 + sweep * 5.4;
            pulse.shine.material.opacity = 0.92;
          } else {
            pulse.shine.material.opacity = 0;
            pulse.shine.position.x = -2.45;
          }
        }

        if (pulse?.spark && pulse?.basePts?.length) {
          const totalPts = pulse.basePts.length;
          const travel = ((t * (isHovered ? 22 : isActive ? 14 : 7) + idx * 9) % totalPts);
          const i0 = Math.floor(travel) % totalPts;
          const i1 = (i0 + 1) % totalPts;
          const frac = travel - Math.floor(travel);
          const p0 = pulse.basePts[i0];
          const p1 = pulse.basePts[i1];
          pulse.spark.position.set(
            p0.x + (p1.x - p0.x) * frac,
            p0.y + (p1.y - p0.y) * frac,
            p0.z + 0.015
          );
          const sparkScale = isHovered ? 2.45 + Math.sin(t * 13) * 0.22 : isActive ? 1.3 : 0.9;
          pulse.spark.scale.setScalar(sparkScale);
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
      <div ref={containerRef} className="w-full h-full" />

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
            {projectName} • 8 Interactive Workspaces
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#f4f0e8] leading-[0.95]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Read the<br />Signs
          </h1>
          <p className="text-xs sm:text-sm text-slate-300/80 mt-3 leading-relaxed">
            Drag to orbit, scroll to zoom, and click any 3D signboard to launch its live project intelligence workspace.
          </p>
        </div>
      )}
    </div>
  );
}

function ProfileSettingsModal({ section, setSection, settings, setSettings, onClose, showToast, onRequestLogout }) {
  const activeTheme = THEMES[settings.appearance.themeId] || THEMES.midnight;
  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[84vh] rounded-3xl border border-white/15 bg-[#07161b] text-slate-100 shadow-2xl overflow-hidden flex flex-col"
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
              <div className="space-y-3">
                <h3 className="text-base font-bold text-white">My Profile</h3>
                <label className="block space-y-1">
                  <span className="text-slate-400">Full Name</span>
                  <input
                    value={settings.profile.fullName}
                    onChange={(e) => setSettings((p) => ({ ...p, profile: { ...p.profile, fullName: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-400">Email</span>
                  <input
                    value={settings.profile.email}
                    onChange={(e) => setSettings((p) => ({ ...p, profile: { ...p.profile, email: e.target.value } }))}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-white"
                  />
                </label>
                <button onClick={() => showToast('Profile saved')} className="px-4 py-2 rounded-xl font-semibold text-[#040d10]" style={{ backgroundColor: activeTheme.accent }}>
                  Save Profile
                </button>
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
                        setSettings((p) => ({ ...p, appearance: { ...p.appearance, themeId: t.id, bgColor: '' } }));
                        showToast(`Applied ${t.name} theme`);
                      }}
                      className={`p-3.5 rounded-2xl border text-left transition ${settings.appearance.themeId === t.id ? 'border-[#e2b857] bg-white/10' : 'border-white/10 bg-black/25 hover:bg-white/5'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-white">{t.name}</span>
                        <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: t.accent }} />
                      </div>
                      <div className="h-6 rounded-lg border border-white/10" style={{ backgroundColor: t.bg }} />
                    </button>
                  ))}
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
function LoginPage({ theme, onAuthSuccess, defaultEmail }) {
  const isLight = theme.mode === 'light';
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(defaultEmail || '');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    onAuthSuccess({
      fullName: mode === 'signup' ? fullName.trim() : null,
      email: email.trim(),
      remember,
    });
  };

  const handleDemoLogin = () => {
    onAuthSuccess({
      fullName: 'Aarav Sharma',
      email: 'aarav@clarivo.app',
      remember: true,
    });
  };

  const handleOAuthLogin = (provider) => {
    const profiles = {
      Google: { fullName: 'Aarav Sharma', email: 'aarav.google@clarivo.app' },
      Fiverr: { fullName: 'Aarav Freelancer', email: 'aarav.fiverr@clarivo.app' },
      GitHub: { fullName: 'aarav-dev', email: 'aarav.github@clarivo.app' },
    };
    const chosen = profiles[provider] || { fullName: 'Aarav Sharma', email: 'aarav@clarivo.app' };
    onAuthSuccess({ ...chosen, remember: true });
  };

  return (
    <div
      className={`relative min-h-screen w-full overflow-hidden flex flex-col lg:flex-row items-center justify-center p-4 sm:p-8 gap-6 transition-all duration-700 ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-[#040d10] text-slate-100'
      }`}
    >
      <style>{`
        @keyframes clarivoFloat {
          0%, 100% { transform: translate3d(0px, 0px, 0px) scale(1); }
          50% { transform: translate3d(18px, -22px, 0px) scale(1.08); }
        }
        @keyframes clarivoSweep {
          0% { transform: translateX(-140%) skewX(-18deg); }
          100% { transform: translateX(260%) skewX(-18deg); }
        }
      `}</style>

      {/* Ambient Animated Orbs */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-25"
        style={{ backgroundColor: theme.secondary, animation: 'clarivoFloat 9s ease-in-out infinite' }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 -right-20 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: theme.accent, animation: 'clarivoFloat 11s ease-in-out infinite reverse' }}
      />

      {/* Left Showcase Panel */}
      <div
        className={`relative overflow-hidden w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-7 sm:p-8 space-y-5 transition-all duration-700 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          style={{ animation: 'clarivoSweep 5.5s ease-in-out infinite' }}
        />
        <div className="space-y-1.5 relative">
          <div
            className="text-4xl sm:text-5xl font-bold tracking-tight leading-none"
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: theme.accent }}
          >
            PIXEL PAIR
          </div>
          <div className="text-[11px] font-mono uppercase tracking-[0.34em] text-cyan-300/90 py-0.5">
            PRESENTS
          </div>
          <div
            className="text-4xl sm:text-5xl font-bold tracking-wide leading-none text-white"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            CLARIVO
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold leading-tight relative" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
          Turn Unclear Ideas Into Clear Project Briefs.
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed relative">
          Explore all 8 interactive workspaces on a 3D signpost, detect contradictions, and export client-ready briefs.
        </p>
      </div>

      {/* Right Auth Card */}
      <div
        className={`relative overflow-hidden w-full max-w-md rounded-3xl border border-white/15 bg-[#07161b]/90 backdrop-blur-xl p-7 sm:p-8 shadow-2xl transition-all duration-700 delay-100 ${
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
        }`}
      >
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-black/40 border border-white/10 mb-6">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
              mode === 'login' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
              mode === 'signup' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'signup' && (
            <label className="block space-y-1.5">
              <span className="text-slate-300 font-medium">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-slate-300 font-medium">Email Address</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@clarivo.app"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-slate-300 font-medium">Password</span>
            <div className="relative">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-black/45 border border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-[11px] font-mono text-slate-300 hover:text-white hover:bg-white/10"
              >
                {showPwd ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between pt-0.5">
            <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-white/20 bg-black/40"
              />
              <span>Remember session</span>
            </label>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl font-semibold text-[#040d10] shadow-lg transition hover:brightness-110 active:scale-[0.99]"
            style={{ backgroundColor: theme.accent }}
          >
            {mode === 'login' ? 'Sign In to CLARIVO' : 'Create Account & Enter'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[10px] font-mono uppercase tracking-widest text-slate-400">
          <div className="flex-1 h-px bg-white/10" />
          <span>or continue with</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => handleOAuthLogin('Google')}
            className="py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/15 text-white font-medium transition"
          >
            Google
          </button>
          <button
            type="button"
            onClick={() => handleOAuthLogin('Fiverr')}
            className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 font-medium transition"
          >
            Fiverr
          </button>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          className="mt-3 w-full py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[11px] font-mono text-slate-300 transition"
        >
          Instant Demo Sign-In
        </button>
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

  const signboardPalette = useMemo(
    () => WORKSPACES.map((w) => ({ color: w.color, border: w.borderHex, bg: w.bgHex })),
    []
  );

  const particles = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => {
        const sw = signboardPalette[i % signboardPalette.length];
        return {
          id: i,
          left: `${(i * 37) % 100}%`,
          top: `${(i * 53) % 100}%`,
          size: (i % 3) + 1.6,
          duration: 5 + (i % 6),
          delay: (i % 5) * 0.35,
          color: sw.color,
        };
      }),
    [signboardPalette]
  );

  useEffect(() => {
    const start = performance.now();
    const totalDuration = 4700; // 0-1s oversized, 1-3s zoom-out, 3-4.5s reveal+loading, 4.5-5s exit
    let rafId = 0;
    let exitTimer = 0;
    let doneTimer = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / totalDuration);

      const rawPct = Math.round(t * 100);
      const clampedPct = !isInitialized && rawPct > 92 ? 92 : rawPct;
      setProgress(clampedPct);

      if (elapsed >= 3000 && elapsed < 4450) {
        setPhase('reveal');
      } else if (elapsed >= 4450) {
        setPhase('exit');
      }

      if (t < 1 || !isInitialized) {
        rafId = requestAnimationFrame(tick);
      } else if (!completedRef.current) {
        completedRef.current = true;
        setProgress(100);
        setPhase('exit');
        exitTimer = window.setTimeout(() => {
          onComplete();
        }, 520);
      }
    };

    rafId = requestAnimationFrame(tick);

    doneTimer = window.setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        setProgress(100);
        setPhase('exit');
        window.setTimeout(onComplete, 500);
      }
    }, 5400);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [isInitialized, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[120] overflow-hidden flex flex-col items-center justify-center text-white transition-all duration-500 ${
        phase === 'exit' ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        perspective: '1600px',
        backgroundColor: '#040d10',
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
            `radial-gradient(circle at 50% 44%, rgba(34, 211, 238, 0.16), rgba(37, 33, 110, 0.24) 40%, ${theme.bg || '#040d10'} 78%)`,
        }}
      />
      <div
        className="pointer-events-none absolute -left-1/4 top-1/4 w-[140vw] h-32 blur-3xl"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.34), rgba(129, 140, 248, 0.3), transparent)',
          animation: 'clarivoStreakA 6.5s ease-in-out infinite',
        }}
      />
      <div
        className="pointer-events-none absolute -right-1/4 bottom-1/4 w-[140vw] h-28 blur-3xl"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(245, 158, 11, 0.28), rgba(236, 72, 153, 0.3), transparent)',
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
            backgroundImage: 'linear-gradient(110deg, #67e8f9 0%, #818cf8 24%, #f59e0b 48%, #3b82f6 72%, #ec4899 100%)',
            filter: 'drop-shadow(0 0 42px rgba(129, 140, 248, 0.38))',
            animation: 'clarivoZoomOutHero 4.95s cubic-bezier(0.16, 1, 0.3, 1) forwards',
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
                style={{ backgroundColor: w.color, boxShadow: `0 0 8px ${w.color}` }}
              />
            ))}
          </div>
          <div className="text-[11px] font-mono uppercase tracking-[0.28em] text-cyan-200/85">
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
                  background: 'linear-gradient(90deg, #22d3ee, #818cf8, #f59e0b, #3b82f6, #10b981, #ec4899)',
                  boxShadow: '0 0 18px rgba(129, 140, 248, 0.65)',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>Initializing workspace</span>
              <span className="text-cyan-200 font-semibold">{progress}%</span>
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
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      return localStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [showPostLoginLoader, setShowPostLoginLoader] = useState(false);
  const [workspaceInitialized, setWorkspaceInitialized] = useState(false);
  const [activeWs, setActiveWs] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [ddOpen, setDdOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeSettingsSection, setActiveSettingsSection] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState('Auto-saved');
  const [toast, setToast] = useState(null);

  const workspaceScrollRef = useRef(null);
  const closeTimerRef = useRef(null);
  const toastTimerRef = useRef(null);

  const activeTheme = useMemo(
    () => THEMES[settings.appearance.themeId] || THEMES.midnight,
    [settings.appearance.themeId]
  );
  const isLight = activeTheme.mode === 'light';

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

  const handleAuthSuccess = ({ fullName, email, remember }) => {
    setSettings((p) => ({
      ...p,
      profile: {
        ...p.profile,
        email: email || p.profile.email,
        fullName: fullName || p.profile.fullName,
      },
    }));
    setWorkspaceInitialized(false);
    setShowPostLoginLoader(true);
    setIsAuthenticated(true);
    try {
      if (remember) localStorage.setItem(AUTH_KEY, 'true');
      else localStorage.removeItem(AUTH_KEY);
    } catch {}
  };

  if (!isAuthenticated) {
    return (
      <LoginPage
        theme={activeTheme}
        defaultEmail={settings.profile.email}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none sm:select-auto transition-colors duration-300"
      style={{ fontFamily: "'Inter', sans-serif", backgroundColor: settings.appearance.bgColor || activeTheme.bg }}
      onClick={() => { setDdOpen(false); setProfileOpen(false); }}
    >
      {/* Post-Login Cinematic Brand Reveal & Loading Screen (shown once after login) */}
      {showPostLoginLoader && (
        <PostLoginCinematicLoader
          theme={activeTheme}
          userName={settings.profile.fullName}
          isInitialized={workspaceInitialized}
          onComplete={() => {
            setShowPostLoginLoader(false);
            showToast('Signed in successfully');
          }}
        />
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
                onClick={() => {
                  setProfileOpen(false);
                  setActiveSettingsSection(s.id);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-white/10 transition"
              >
                {s.label}
              </button>
            ))}
            <div className="my-1 h-px bg-current/10" />
            <button
              onClick={() => {
                setProfileOpen(false);
                setLogoutModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition"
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
          className={`fixed inset-0 z-40 flex items-center justify-center lg:justify-end lg:pr-10 xl:pr-14 p-4 sm:p-6 pt-20 transition-[background-color,backdrop-filter] duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${isFlipped || isClosing ? 'bg-black/40 backdrop-blur-[4px]' : 'bg-transparent pointer-events-none'}`}
          style={{ perspective: '1850px', perspectiveOrigin: '50% 46%' }}
          onClick={(e) => { if (e.target === e.currentTarget) closeWorkspace(); }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[920px] h-[82vh] max-h-[820px]"
            style={{
              transformStyle: 'preserve-3d',
              WebkitTransformStyle: 'preserve-3d',
              transformOrigin: '50% 50%',
              willChange: 'transform',
              backfaceVisibility: 'visible',
              transform: isFlipped
                ? 'translateZ(0px) rotateY(0deg) scale(1)'
                : 'translateZ(-28px) rotateY(180deg) scale(0.95)',
              transition: 'transform 780ms cubic-bezier(0.65, 0, 0.35, 1)',
            }}
          >
            {/* Front Face */}
            <div
              className="absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-8 text-center shadow-2xl overflow-hidden"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
                willChange: 'transform',
                transform: 'rotateY(180deg) translateZ(1px)',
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
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
                willChange: 'transform',
                transform: 'rotateY(0deg) translateZ(1px)',
              }}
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
                  setActiveWs(null);
                  setActiveSettingsSection(null);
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