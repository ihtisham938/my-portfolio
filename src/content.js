// Every claim on the page lives here, so there is one place to check that
// nothing on the site overstates what actually shipped.
//
// Client work is described by architecture and scope only — no client name, no
// product names, no proprietary detail.

export const CONTACT = {
  email: 'ihtisham938@gmail.com',
  github: 'https://github.com/ihtisham938',
  linkedin: 'https://www.linkedin.com/in/ihtisham-ali-29b1101b5/',
  availability: '2 slots · Q4 2026',
  response: 'Within 24 hours',
  engagements: 'Contract · Retainer',
  based: 'Islamabad, remote',
};

export const METRICS = [
  {
    label: 'Gateways, one interface',
    figure: '4',
    tone: 'c1',
    sub: 'PayU · Ozow · PayFlex · Turnstay',
  },
  {
    label: 'Legacy consolidated',
    figure: '49→1',
    tone: 'c2',
    sub: 'A sprawling solution rebuilt as vertical slices',
  },
  {
    label: 'Payments left in limbo',
    figure: '0',
    tone: 'ok',
    sub: 'Retry and expiry close every open transaction',
  },
  {
    label: 'Years live in production',
    figure: '4',
    tone: '',
    sub: 'Systems still running, still maintained by me',
  },
];

export const SERVICES = [
  {
    tag: '01 · Payments',
    title: 'Payment platforms',
    body: 'Hosted checkout, gateway abstraction, virtual cards, and the finance-side reconciliation that makes month-end boring again.',
    points: ['Multi-gateway routing', 'Retry & expiry semantics', 'Reconciliation + audit trail'],
    accent: '#3aa8f0',
    width: '34%',
  },
  {
    tag: '02 · Integration',
    title: 'System integration',
    body: 'PMS and CRM bridges, legacy SOAP to modern REST, event-driven with deduplication and per-entity ordering so one slow vendor cannot stall the rest.',
    points: ['Vendor migrations', 'Idempotent messaging', 'Multi-tenant credentials'],
    accent: '#a78bfa',
    width: '52%',
  },
  {
    tag: '03 · Real-time & AI',
    title: 'Live systems & pipelines',
    body: 'Kiosk-to-staff sync, order alerting with acknowledgement, and speech-to-insight pipelines where the model was benchmarked rather than guessed.',
    points: ['SignalR / Socket.io sync', 'Ack + dedupe alerting', 'Speech → structured insight'],
    accent: '#2fd39b',
    width: '26%',
  },
];

export const TX_STATES = [
  { name: 'Initiated', value: '—', dot: '#546d8a', tone: '' },
  { name: 'Pending', value: 'watched', dot: '#3aa8f0', tone: 'c1' },
  { name: 'Settled', value: '✓', dot: '#2fd39b', tone: 'ok' },
  { name: 'Stalled', value: 'retried', dot: '#e8734a', tone: 'old' },
  { name: 'Expired', value: 'closed', dot: '#a78bfa', tone: 'c2' },
];

export const SYSTEMS = [
  {
    id: 'payments',
    chips: [
      { text: 'Payments', kind: 'on' },
      { text: 'In production', kind: 'live' },
    ],
    title: 'Card payments across four gateways, one abstraction',
    desc: 'Hosted card-payment pages for guests plus a finance and admin portal for reconciliation and reporting. Every gateway sits behind one internal payment interface, so onboarding a fifth provider is an implementation, not a rewrite. Background jobs retry and expire orphaned payments instead of leaving money in an unknown state.',
    stack: '.NET Core · Hangfire · Azure AD · SQL Server · React',
    visual: 'states',
    note: 'No transaction is allowed to end in an undefined state. That single rule is most of what separates a payment integration from a payment platform.',
  },
  {
    id: 'migration',
    chips: [
      { text: 'Integration', kind: 'on' },
      { text: 'In flight', kind: '' },
    ],
    title: 'Moving a hotel group off a legacy PMS vendor',
    desc: 'A ground-up rebuild replacing SOAP calls and nightly file drops with a modern REST integration. The system it replaces had grown to roughly 49 projects and a scheduled job per concern. The new one is a clean-architecture platform where a feature is a vertical slice and an integration is a folder — designed to carry a hundred integrations without the sprawl.',
    stack: '.NET 10 · Azure Functions · Service Bus · EF Core · MediatR',
    visual: 'migration',
    diagramLabel: 'Before → after',
    diagramTag: { text: 'event-driven', tone: 'c2' },
    caption: "One slow third party can never sit inside another integration's request path.",
  },
  {
    id: 'pipeline',
    chips: [
      { text: 'Applied AI', kind: 'on' },
      { text: 'In production', kind: 'live' },
    ],
    title: 'Call audio into structured operational insight',
    desc: 'A production pipeline that ingests call-centre audio, transcribes it, analyses it for topic and intent, categorises the result and stores it. Five discrete stages, so each scales and fails independently. Before committing to a speech model I built a separate harness to benchmark the options on real call audio, rather than picking one off a blog post.',
    stack: 'Azure Cognitive Services · Functions · Whisper · .NET 8 · Blob Storage',
    visual: 'pipeline',
    diagramLabel: 'Five stages · independent failure',
    diagramTag: { text: 'benchmarked', tone: 'ok' },
    caption: 'A failure costs one stage, not the whole run.',
  },
];

export const PHASES = [
  {
    key: 'PHASE 01',
    title: 'Scope the failure modes',
    body: 'A week mapping the integration surface: what the vendor actually returns, where data goes stale, what happens when a third party is down. You get a written architecture and a fixed price before anyone writes code.',
  },
  {
    key: 'PHASE 02',
    title: 'Build in vertical slices',
    body: 'One working path end to end, then the next. Deployed to staging you can watch from day one, so progress is something you see rather than something I report.',
  },
  {
    key: 'PHASE 03',
    title: 'Hand over something ownable',
    body: 'Architecture diagrams, runbooks and a codebase your own team can pick up. Retainer available for the long tail, but never required to keep it running.',
  },
];
