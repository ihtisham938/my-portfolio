// Every claim on the page lives here, so there is one place to check that
// nothing on the site overstates what actually shipped.
//
// Client work is described by architecture and scope only — no client name, no
// product names, no proprietary detail.

export const CONTACT = {
  email: 'ihtisham938@gmail.com',
  // Click-to-chat rather than a tel: link and a printed number — a bare number
  // in page text gets scraped and turned into spam calls within days. The digits
  // are still in the href, so this reduces trivial harvesting, not all of it.
  whatsapp: 'https://wa.me/923115276194',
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

// The stack band exists so nobody searching for a ".NET developer" or a
// "Next.js developer" bounces off a page that only talks about payments.
export const STACK = [
  {
    label: 'Backend',
    items: ['.NET / C#', '.NET Core', 'ASP.NET', 'EF Core', 'Node / Express'],
    accent: '#3aa8f0',
  },
  {
    label: 'Frontend',
    items: ['Next.js', 'React', 'TypeScript', 'Redux', 'Tailwind'],
    accent: '#a78bfa',
  },
  {
    label: 'Cloud & data',
    items: ['Azure Functions', 'Service Bus', 'SQL Server', 'PostgreSQL', 'Azure DevOps'],
    accent: '#2fd39b',
  },
  {
    label: 'Real-time & AI',
    items: ['SignalR', 'Socket.io', 'Cognitive Services', 'LLM integration', 'Chrome MV3'],
    accent: '#e8734a',
  },
];

// Framed as the client's problem, not my job title.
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
    body: 'Two systems that refuse to talk to each other. PMS and CRM bridges, legacy SOAP to modern REST, event-driven with deduplication and ordering so one slow vendor cannot stall the rest.',
    points: ['Vendor migrations', 'Idempotent messaging', 'Multi-tenant credentials'],
    accent: '#a78bfa',
    width: '52%',
  },
  {
    tag: '03 · Product',
    title: 'Full-stack web apps',
    body: 'The whole thing, not a layer of it: .NET APIs behind Next.js and React front ends, with the auth, roles and admin tooling a real business needs on day one.',
    points: ['.NET + Next.js end to end', 'Azure AD / MSAL auth', 'Admin & finance portals'],
    accent: '#3aa8f0',
    width: '68%',
  },
  {
    tag: '04 · Legacy',
    title: 'Modernisation',
    body: 'The system nobody wants to touch. I rebuild it incrementally, in vertical slices, while the old one keeps running — no big-bang cutover, no frozen roadmap.',
    points: ['Strangler-style rebuilds', 'Clean architecture', 'Zero-downtime migration'],
    accent: '#e8734a',
    width: '44%',
  },
  {
    tag: '05 · Real-time',
    title: 'Live systems & alerting',
    body: 'When someone has to know within a second. Kiosk-to-staff sync, live dashboards, and order alerting with acknowledgement so a missed order is impossible.',
    points: ['SignalR / Socket.io', 'Ack + dedupe semantics', 'Health & ops dashboards'],
    accent: '#2fd39b',
    width: '26%',
  },
  {
    tag: '06 · Automation & AI',
    title: 'Manual work, removed',
    body: 'Ops work a person is doing by hand. Speech-to-insight pipelines, document and ID capture, review-to-ticket automation, scheduled jobs that close the loop.',
    points: ['Speech → structured insight', 'OCR & document capture', 'Third-party API automation'],
    accent: '#a78bfa',
    width: '38%',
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

// Shown as a compact grid under the three diagrammed systems — breadth without
// diluting the ones that carry the argument.
export const MORE_SYSTEMS = [
  {
    tag: 'Full-stack',
    title: 'PMS ↔ CRM middleware and ops console',
    desc: 'Middleware bridging property-management and CRM data across a hotel group — guest profiles, companies, revenue, invoicing — plus the internal console staff work in daily. The largest codebase I have worked in.',
    stack: '.NET · Next.js · Redux · Azure MSAL · SQL Server',
  },
  {
    tag: 'Browser platform',
    title: 'Staff extension over a vendor UI',
    desc: 'A Manifest V3 extension front-desk staff run on top of a third-party PMS web app: guest document capture, ID scanning, e-signature, and live kiosk sync so a guest finishing at a kiosk updates the staff panel instantly.',
    stack: 'Chrome MV3 · React · TypeScript · SignalR · WXT',
  },
  {
    tag: 'Real-time',
    title: 'Order alerting, three moving parts',
    desc: 'A WooCommerce webhook plugin feeds an Express and PostgreSQL backend, which pushes to a Next.js dashboard over Socket.io. Acknowledgement and dedupe built in — the failure that matters is a missed order, not a repeated one.',
    stack: 'Node / Express · PostgreSQL · Socket.io · Next.js',
  },
  {
    tag: 'Automation',
    title: 'Guest reviews into actual work',
    desc: 'Pulls satisfaction responses from a third-party review platform, auto-generates tickets for low-scoring feedback and notifies the right people. Turns a report nobody reads into work that lands in someone’s queue.',
    stack: '.NET · EF Core · Mailgun · Clean Architecture',
  },
];

// Placed after the specific work, never before it. The proof earns the trust;
// this line makes sure nobody rules themselves out for being the wrong shape.
export const CATCH_ALL = {
  heading: 'Not on this list?',
  body: "Everything above is what I've been hired for most, not the limit of it. If you need a web app, an internal tool, a customer portal, a dashboard, an API, an automation, or something that doesn't have a name yet — I build the whole thing, database to interface, and I own it end to end.",
  line: "Tell me the problem in plain language. If I'm not the right person for it, I'll say so and point you at who is.",
  examples: [
    'Web & mobile-ready apps',
    'Internal tools & portals',
    'APIs & backends',
    'Dashboards & reporting',
    'Automations & scheduled jobs',
    'Browser extensions',
    'Third-party integrations',
    'Rescue & handover projects',
  ],
};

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
