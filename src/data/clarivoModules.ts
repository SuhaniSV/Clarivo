export const CLARIVO_MODULES = [
  {
    id: 'ai', num: '01', title: 'REQUEST ANALYSIS', short: 'Analysis',
    color: '#00f5ff', bgHex: '#063b4d', borderHex: '#67e8f9',
    desc: 'Analyse the raw request, extract objectives and features, and detect vague language or contradictions',
    summary: 'Initial request, extracted objectives, vague terms and conflicting expectations',
    boardDescription: 'ANALYSE  •  EXTRACT  •  DETECT',
    owner: 'AI ANALYSIS',
  },
  {
    id: 'requirements', num: '02', title: 'REQUIREMENT CLASSIFICATION', short: 'Classification',
    color: '#2eff9b', bgHex: '#07472c', borderHex: '#6ee7b7',
    desc: 'Separate every extracted requirement into Confirmed, Unclear and Missing with category and priority',
    summary: 'Trace each requirement to the original request and track its confirmation status',
    boardDescription: 'CONFIRMED  •  UNCLEAR  •  MISSING',
    owner: 'REQUIREMENT ENGINE',
  },
  {
    id: 'client', num: '03', title: 'CLARIFICATION HUB', short: 'Clarification',
    color: '#ffd000', bgHex: '#4d3604', borderHex: '#fde047',
    desc: 'Generate contextual follow-up questions, prioritise unanswered doubts, capture client replies and verify the understanding',
    summary: 'Adaptive questions, client answers and a clear confirmation checkpoint for every open doubt',
    boardDescription: 'ASK  •  ANSWER  •  VERIFY',
    owner: 'CLARIFICATION HUB',
  },
  {
    id: 'brief', num: '04', title: 'SCOPE & BOUNDARIES', short: 'Scope',
    color: '#ff9d00', bgHex: '#4f2804', borderHex: '#fdba74',
    desc: 'Define what is included, excluded or undecided and expose scope gaps before development begins',
    summary: 'Clear project boundaries and pending scope decisions linked to each requirement',
    boardDescription: 'IN SCOPE  •  OUT OF SCOPE  •  UNDECIDED',
    owner: 'SCOPE PLANNER',
  },
  {
    id: 'scope', num: '05', title: 'PROJECT BRIEF STUDIO', short: 'Brief Studio',
    color: '#38bdf8', bgHex: '#07355c', borderHex: '#7dd3fc',
    desc: 'Generate and edit a structured brief with objectives, requirements, deliverables and acceptance criteria',
    summary: 'Editable project documentation built from verified requirements, not assumptions',
    boardDescription: 'GENERATE  •  EDIT  •  FINALISE',
    owner: 'BRIEF EDITOR',
  },
  {
    id: 'tasks', num: '06', title: 'DELIVERABLES CHECKLIST', short: 'Checklist',
    color: '#facc15', bgHex: '#4a3505', borderHex: '#fef08a',
    desc: 'Turn confirmed requirements into actionable deliverables and track completion status',
    summary: 'A practical checklist of what must be delivered, with clear completion tracking',
    boardDescription: 'DELIVERABLES  •  OWNERS  •  STATUS',
    owner: 'DELIVERABLES TRACKER',
  },
  {
    id: 'export', num: '07', title: 'EXPORT & DRAFT HISTORY', short: 'Export & History',
    color: '#34d399', bgHex: '#084735', borderHex: '#a7f3d0',
    desc: 'Copy, print and export the final project brief, with working draft preservation',
    summary: 'Prepare a shareable brief and keep the current working draft available',
    boardDescription: 'SAVE  •  EXPORT  •  SHARE',
    owner: 'DOCUMENT OUTPUT',
  },
  {
    id: 'analytics', num: '08', title: 'PROJECT INSIGHTS', short: 'Insights',
    color: '#ff4d6d', bgHex: '#4d0d1d', borderHex: '#fda4af',
    desc: 'See requirement completeness, unresolved questions and recent project decisions',
    summary: 'A quick project-readiness view showing what is confirmed and what still needs attention',
    boardDescription: 'READINESS  •  GAPS  •  ACTIVITY',
    owner: 'PROJECT HEALTH',
  },
];

export const BOARD_PALETTES = {
  ai: { top: '#C9FFF8', bottom: '#56E7D7', ink: '#001D20', muted: '#0A3033', edge: '#00A99A', badge: '#07534E', glow: '#42FFF0' },
  requirements: { top: '#E0FFAF', bottom: '#A9F36B', ink: '#102306', muted: '#263F14', edge: '#61B52D', badge: '#315E18', glow: '#B8FF62' },
  client: { top: '#FFF0A6', bottom: '#FFD14F', ink: '#2C1B00', muted: '#493006', edge: '#D28A00', badge: '#78500B', glow: '#FFE66B' },
  brief: { top: '#FFD2AF', bottom: '#FF9B68', ink: '#321205', muted: '#542313', edge: '#E2672C', badge: '#873B19', glow: '#FFB17D' },
  scope: { top: '#C8E8FF', bottom: '#79C5FF', ink: '#061D35', muted: '#173957', edge: '#1689D4', badge: '#15558A', glow: '#80D2FF' },
  tasks: { top: '#FFF5A6', bottom: '#FFDA4D', ink: '#281F00', muted: '#493900', edge: '#C18A00', badge: '#785708', glow: '#FFE96B' },
  export: { top: '#C8FFE8', bottom: '#61E8B7', ink: '#03251B', muted: '#174431', edge: '#159A72', badge: '#105B45', glow: '#7DFFD0' },
  analytics: { top: '#FFD3E2', bottom: '#FF91B7', ink: '#30091C', muted: '#542039', edge: '#CF3D78', badge: '#802A4E', glow: '#FF9EC4' },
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
      const signals = text.match(/\b(catalog|filter|cart|checkout|stripe|pay|dashboard|admin|login|launch|budget|hosting)\b/gi) || [];
      const flags = text.match(/\b(asap|modern|fast|flexible|scalable|simple|easy|seamless|soon|tbd)\b/gi) || [];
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
