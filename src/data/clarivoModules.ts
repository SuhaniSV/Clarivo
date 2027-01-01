export const CLARIVO_MODULES = [
  {
    id: 'ai', num: '01', title: 'AI INTELLIGENCE', short: 'AI Analysis',
    color: '#00f5ff', bgHex: '#063b4d', borderHex: '#67e8f9',
    desc: 'Heuristic request analyzer, extraction & clarification engine',
    summary: 'Context synthesis, conflict flagging & smart routing',
    boardDescription: 'SMART REQUEST ANALYSIS',
    owner: 'AI INTELLIGENCE ENGINE',
  },
  {
    id: 'requirements', num: '02', title: 'REQUIREMENTS', short: 'Requirements',
    color: '#2eff9b', bgHex: '#07472c', borderHex: '#6ee7b7',
    desc: 'Requirement management board, duplicate & conflict detection',
    summary: 'Requirement management board, duplicate & conflict detection',
    boardDescription: 'CAPTURE  •  CLARIFY  •  CONFIRM',
    owner: 'PROJECT TEAM',
  },
  {
    id: 'client', num: '03', title: 'CLIENT ZONE', short: 'Client Zone',
    color: '#ffd000', bgHex: '#4d3604', borderHex: '#fde047',
    desc: 'Client communication, Q&A triage & response conversion',
    summary: 'Client communication, Q&A triage & response conversion',
    boardDescription: 'CLIENT MESSAGES & DECISIONS',
    owner: 'CLIENT OPERATIONS',
  },
  {
    id: 'brief', num: '04', title: 'BRIEF STUDIO', short: 'Brief Studio',
    color: '#ff9d00', bgHex: '#4f2804', borderHex: '#fdba74',
    desc: 'Editable 14-section project brief generator & version history',
    summary: 'Editable 14-section project brief generator & version history',
    boardDescription: 'BUILD A CLEAR PROJECT BRIEF',
    owner: 'BRIEF EDITOR',
  },
  {
    id: 'scope', num: '05', title: 'SCOPE LAB', short: 'Scope Lab',
    color: '#38bdf8', bgHex: '#07355c', borderHex: '#7dd3fc',
    desc: 'Scope intelligence, dependencies, creep alerts & SRS outline',
    summary: 'ScopeGuard comparisons, change impact & baseline diffs',
    boardDescription: 'FEATURES  •  DEPENDENCIES  •  SRS',
    owner: 'SCOPEGUARD',
  },
  {
    id: 'tasks', num: '06', title: 'TASK STATION', short: 'Task Station',
    color: '#facc15', bgHex: '#4a3505', borderHex: '#fef08a',
    desc: 'Deliverables, Kanban board, subtasks & milestone tracking',
    summary: 'Deliverables, Kanban board, subtasks & milestone tracking',
    boardDescription: 'DELIVERABLES & MILESTONES',
    owner: 'DELIVERY TEAM',
  },
  {
    id: 'export', num: '07', title: 'EXPORT HUB', short: 'Export Hub',
    color: '#34d399', bgHex: '#084735', borderHex: '#a7f3d0',
    desc: 'Real Blob downloads for briefs, CSVs, SRS & print-to-PDF',
    summary: 'Real Blob downloads for briefs, CSVs, SRS & print-to-PDF',
    boardDescription: 'DOWNLOAD BRIEFS  •  CSV  •  PDF',
    owner: 'EXPORT ENGINE',
  },
  {
    id: 'analytics', num: '08', title: 'ANALYTICS', short: 'Analytics',
    color: '#ff4d6d', bgHex: '#4d0d1d', borderHex: '#fda4af',
    desc: 'Live KPI intelligence, SVG charts & audit activity log',
    summary: 'Live KPI intelligence, SVG charts & audit activity log',
    boardDescription: 'PROJECT INSIGHTS & ACTIVITY',
    owner: 'ANALYTICS ENGINE',
  },
];

export const BOARD_PALETTES = {
  ai: { top: '#C9FFF8', bottom: '#56E7D7', ink: '#052E32', muted: '#174C50', edge: '#00A99A', badge: '#07534E', glow: '#42FFF0' },
  requirements: { top: '#E0FFAF', bottom: '#A9F36B', ink: '#18340D', muted: '#365723', edge: '#61B52D', badge: '#315E18', glow: '#B8FF62' },
  client: { top: '#FFF0A6', bottom: '#FFD14F', ink: '#493006', muted: '#6A4B12', edge: '#D28A00', badge: '#78500B', glow: '#FFE66B' },
  brief: { top: '#FFD2AF', bottom: '#FF9B68', ink: '#4B200D', muted: '#74391F', edge: '#E2672C', badge: '#873B19', glow: '#FFB17D' },
  scope: { top: '#C8E8FF', bottom: '#79C5FF', ink: '#0A2D4D', muted: '#254E70', edge: '#1689D4', badge: '#15558A', glow: '#80D2FF' },
  tasks: { top: '#FFF5A6', bottom: '#FFDA4D', ink: '#403307', muted: '#6A5710', edge: '#C18A00', badge: '#785708', glow: '#FFE96B' },
  export: { top: '#C8FFE8', bottom: '#61E8B7', ink: '#08382B', muted: '#285B47', edge: '#159A72', badge: '#105B45', glow: '#7DFFD0' },
  analytics: { top: '#FFD3E2', bottom: '#FF91B7', ink: '#4B1830', muted: '#74324B', edge: '#CF3D78', badge: '#802A4E', glow: '#FF9EC4' },
};

const BRIEF_KEYS = [
  'Project Overview', 'Objectives', 'Target Audience', 'User Roles',
  'Functional Requirements', 'Non-functional Requirements', 'Technical Requirements',
  'Scope', 'Deliverables', 'Timeline', 'Responsibilities',
  'Acceptance Criteria', 'Risks and Assumptions', 'Open Questions',
];

function formatUpdatedAt(value) {
  if (!value) return 'Not updated yet';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not updated yet';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function getModuleLiveStatus(moduleId, data = {}) {
  const module = CLARIVO_MODULES.find((item) => item.id === moduleId) || CLARIVO_MODULES[0];
  const requirements = Array.isArray(data.requirements) ? data.requirements : [];
  const questions = Array.isArray(data.questions) ? data.questions : [];
  const messages = Array.isArray(data.messages) ? data.messages : [];
  const tasks = Array.isArray(data.tasks) ? data.tasks : [];
  const auditLog = Array.isArray(data.auditLog) ? data.auditLog : [];
  const brief = data.briefSections || {};
  let itemCount = 0;
  let pendingCount = 0;

  switch (moduleId) {
    case 'ai': {
      const text = String(data.rawRequestText || '');
      const signals = text.match(/\\b(catalog|filter|cart|checkout|stripe|pay|dashboard|admin|login|launch|budget|hosting)\\b/gi) || [];
      const flags = text.match(/\\b(asap|modern|fast|flexible|scalable|simple|easy|seamless|soon|tbd)\\b/gi) || [];
      itemCount = new Set(signals.map((word) => word.toLowerCase())).size;
      pendingCount = flags.length;
      break;
    }
    case 'requirements':
      itemCount = requirements.length;
      pendingCount = requirements.filter((item) => !/^confirmed$/i.test(String(item.status || ''))).length;
      break;
    case 'client':
      itemCount = messages.length + questions.length;
      pendingCount = questions.filter((item) => /^pending$/i.test(String(item.status || ''))).length;
      break;
    case 'brief':
      itemCount = BRIEF_KEYS.length;
      pendingCount = BRIEF_KEYS.filter((key) => !String(brief[key] || '').trim()).length;
      break;
    case 'scope':
      itemCount = requirements.length;
      pendingCount = requirements.filter((item) => /^undecided$/i.test(String(item.scope || ''))).length;
      break;
    case 'tasks':
      itemCount = tasks.length;
      pendingCount = tasks.filter((item) => !/^(done|complete|completed)$/i.test(String(item.status || ''))).length;
      break;
    case 'export':
      itemCount = 4;
      pendingCount = 0;
      break;
    case 'analytics':
      itemCount = auditLog.length;
      pendingCount = tasks.filter((item) => !/^(done|complete|completed)$/i.test(String(item.status || ''))).length;
      break;
    default:
      itemCount = 0;
      pendingCount = 0;
  }

  return {
    owner: module.owner,
    itemCount,
    pendingCount,
    statusLabel: pendingCount > 0 ? 'ACTION REQUIRED' : 'IN SYNC',
    lastUpdated: formatUpdatedAt(data.project?.updatedAt),
  };
}
