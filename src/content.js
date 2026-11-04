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

// Four figures directly under the hero, so they have to argue the same case it
// does. Previously two of the four were payment figures, which pulled the whole
// page back to a specialism the hero had deliberately widened out of.
export const METRICS = [
  {
    label: 'Pipeline stages, independent',
    figure: '5',
    tone: 'c2',
    sub: 'Call audio to structured data, each stage failing alone',
  },
  {
    label: 'Legacy consolidated',
    figure: '49→1',
    tone: 'c1',
    sub: 'A sprawling solution rebuilt as vertical slices',
  },
  {
    label: 'Payments left in limbo',
    figure: '0',
    tone: 'ok',
    sub: 'Retry and expiry close every open transaction',
  },
  {
    label: 'Years building production systems',
    figure: '5',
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
    tag: '01 · Automation & AI',
    title: 'Manual work, removed',
    body: 'Ops work a person is doing by hand — removed, not documented.',
    points: ['Speech → structured insight', 'OCR & document capture', 'LLM features in production'],
    accent: '#a78bfa',
    width: '68%',
  },
  {
    tag: '02 · Product',
    title: 'Full-stack web apps',
    body: 'The whole thing, not a layer of it — API, front end, auth, admin.',
    points: ['.NET + Next.js end to end', 'Azure AD / MSAL auth', 'Admin & finance portals'],
    accent: '#3aa8f0',
    width: '62%',
  },
  {
    tag: '03 · Integration',
    title: 'System integration',
    body: 'Two systems that refuse to talk to each other.',
    points: ['Vendor migrations', 'Idempotent messaging', 'Multi-tenant credentials'],
    accent: '#a78bfa',
    width: '52%',
  },
  {
    tag: '04 · Payments',
    title: 'Payment platforms',
    body: 'Checkout, routing, and the reconciliation that makes month-end boring again.',
    points: ['Multi-gateway routing', 'Retry & expiry semantics', 'Reconciliation + audit trail'],
    accent: '#3aa8f0',
    width: '44%',
  },
  {
    tag: '05 · Legacy',
    title: 'Modernisation',
    body: 'The system nobody wants to touch — rebuilt while it keeps running.',
    points: ['Strangler-style rebuilds', 'Clean architecture', 'Zero-downtime migration'],
    accent: '#e8734a',
    width: '38%',
  },
  {
    tag: '06 · Real-time',
    title: 'Live systems & alerting',
    body: 'When someone has to know within a second.',
    points: ['SignalR / Socket.io', 'Ack + dedupe semantics', 'Health & ops dashboards'],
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
    id: 'pipeline',
    chips: [
      { text: 'Applied AI', kind: 'on' },
      { text: 'In production', kind: 'live' },
    ],
    title: 'Call audio into structured operational insight',
    desc: 'Call-centre audio in, structured insight out — five stages, each scaling and failing on its own. Before committing to a speech model I built a harness and benchmarked the options on real call audio, rather than picking one off a blog post.',
    stack: 'Azure Cognitive Services · Functions · Whisper · .NET 8 · Blob Storage',
    visual: 'pipeline',
    caseSlug: 'speech-benchmark',
    diagramLabel: 'Five stages · independent failure',
    diagramTag: { text: 'benchmarked', tone: 'ok' },
    caption: 'A failure costs one stage, not the whole run.',
  },
  {
    id: 'payments',
    chips: [
      { text: 'Payments', kind: 'on' },
      { text: 'In production', kind: 'live' },
    ],
    title: 'Card payments across four gateways, one abstraction',
    desc: 'Hosted card pages for guests, plus the finance portal that reconciles them. Every gateway sits behind one internal interface, so a fifth provider is an implementation, not a rewrite. Background jobs retry and expire orphans rather than leave money in an unknown state.',
    stack: '.NET Core · Hangfire · Azure AD · SQL Server · React',
    visual: 'payments',
    states: true,
    diagramLabel: 'Payment flow · one of four gateways',
    diagramTag: { text: 'live', tone: 'c1' },
    caption:
      'Gateways sit behind one internal interface — adding a fifth is a client '
      + 'implementation, not a rewrite.',
    note: 'No transaction is allowed to end in an undefined state. That single rule is most of what separates a payment integration from a payment platform.',
  },
  {
    id: 'migration',
    chips: [
      { text: 'Integration', kind: 'on' },
      { text: 'In flight', kind: '' },
    ],
    title: 'Moving a hotel group off a legacy PMS vendor',
    desc: 'SOAP calls and nightly file drops, replaced with an event-driven REST integration. The system it replaces had grown to roughly 49 projects and a scheduled job per concern. In the new one a feature is a vertical slice and an integration is a folder.',
    stack: '.NET 10 · Azure Functions · Service Bus · EF Core · MediatR',
    visual: 'migration',
    diagramLabel: 'Before → after',
    diagramTag: { text: 'event-driven', tone: 'c2' },
    caption: "One slow third party can never sit inside another integration's request path.",
  },
];
// Four more systems, each carrying its own diagram. They used to be text-only
// cards under the three "real" ones; a reader scanning the page could not tell
// they were production systems too. Every entry here is now the same shape as
// SYSTEMS above — a drawing first, then three facts, then the stack.
//
// `facts` replaced a paragraph on purpose. Nobody evaluating a contractor reads
// four descriptive paragraphs in a row; they scan for scope, surface and scale.
export const MORE_SYSTEMS = [
  {
    id: 'middleware',
    tag: 'Full-stack',
    title: 'PMS ↔ CRM middleware and ops console',
    line: 'Two systems of record that disagreed, kept in agreement both ways.',
    facts: [
      ['Records', 'Guests · companies · revenue · invoicing'],
      ['Surface', 'The internal console staff work in daily'],
      ['Scale', 'Largest codebase I have worked in'],
    ],
    stack: '.NET · Next.js · Redux · Azure MSAL · SQL Server',
    visual: 'middleware',
    diagramLabel: 'Both directions · one contract each side',
    diagramTag: { text: 'in production', tone: 'ok' },
    caption: 'The console reads the middleware, never either system directly.',
  },
  {
    id: 'extension',
    tag: 'Browser platform',
    title: 'Staff extension over software we do not own',
    line: 'Capability added to a vendor web app with no source access and no API.',
    facts: [
      ['Runs in', 'Manifest V3 content script, front-desk browser'],
      ['Adds', 'Document capture · ID scanning · e-signature'],
      ['Live', 'Kiosk finishes, the staff panel updates — no refresh'],
    ],
    stack: 'Chrome MV3 · React · TypeScript · SignalR · WXT',
    visual: 'extension',
    diagramLabel: 'Injected panel · own state',
    diagramTag: { text: 'no vendor API', tone: 'c2' },
    caption: 'The panel owns its own state, so a vendor UI change cannot corrupt it.',
  },
  {
    id: 'realtime',
    tag: 'Real-time',
    title: 'Order alerting, three moving parts',
    line: 'The failure that matters here is a missed order, not a repeated one.',
    facts: [
      ['In', 'Store webhook → Express API → Postgres'],
      ['Out', 'Socket push to a Next.js dashboard'],
      ['Guard', 'Acknowledge and dedupe on an idempotency key'],
    ],
    stack: 'Node / Express · PostgreSQL · Socket.io · Next.js',
    visual: 'realtime',
    diagramLabel: 'Durable first, then pushed',
    diagramTag: { text: 'at-least-once', tone: 'c1' },
    caption: 'Unacknowledged is pushed again. A duplicate is cheaper than a miss.',
  },
  {
    id: 'reviews',
    tag: 'Automation',
    title: 'Guest reviews turned into assigned work',
    line: 'A report nobody read, converted into a ticket with somebody’s name on it.',
    facts: [
      ['Pulls', 'Satisfaction responses on a schedule'],
      ['Decides', 'One score threshold, no human triage step'],
      ['Ends as', 'A routed ticket and a notified owner'],
    ],
    stack: '.NET · EF Core · Mailgun · Clean Architecture',
    visual: 'reviews',
    diagramLabel: 'Score gate · two outcomes',
    diagramTag: { text: 'scheduled', tone: '' },
    caption: 'A passing score stops there. Only the low ones become work.',
  },
];

// Placed after the specific work, never before it. The proof earns the trust;
// this line makes sure nobody rules themselves out for being the wrong shape.
export const CATCH_ALL = {
  heading: 'Not on this list?',
  body: "Everything above is what I've been hired for most, not the limit of it. If it has to work in production, I build the whole thing — database to interface — and own it end to end.",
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

// The one piece of work on this page that isn't client-owned — so it's the only
// one where the actual interface can be shown and clicked. Placed directly
// after the client systems, which deliberately show architecture only.
export const SHOWCASE = {
  slug: 'portfolio-analytics',
  label: 'Own work · public demo',
  title: 'Something you can actually open',
  body:
    'Everything above is client-owned, so it shows architecture and nothing else. '
    + 'This one is mine end to end, built on synthetic data, so the whole interface is '
    + 'public — a portfolio reporting dashboard for wealth managers and their clients.',
  points: [
    'Charts are hand-rolled SVG — no charting library',
    'Colour palette validated for contrast and colour-blindness',
    'Every figure derives from a single price series, so nothing disagrees',
  ],
  stack: 'React · Vite · Tailwind · SVG',
};

// ── Extraction demo ────────────────────────────────────────────────────────
// Every document below is invented. Names, companies, amounts, account numbers
// and reference codes are all fictional — nothing here comes from client data,
// and nothing should, because this text is sent to a third-party model.
export const SAMPLE_DOCS = [
  {
    key: 'invoice',
    label: 'Supplier invoice',
    body: `SHEETS HAPPEN (PTY) LTD
7 Fluffy Pillow Lane, Duvet Bay, 0000
VAT reg: 0000000000

INVOICE  INV-2026-0417
Issued: 14 August 2026
Due: 13 September 2026

Bill to:
Hotel Calmfornia
PO Box 000, Calmfornia Bay, 0000
Attn: Accounts Payable

Description                   Qty    Unit       Total
Linen service, August           1    R 18,400   R 18,400
Replacement towels (bulk)     120    R 62       R 7,440
Delivery surcharge              1    R 350      R 350

Subtotal                                        R 26,190.00
VAT @ 15%                                       R 3,928.50
Total due                                       R 30,118.50

Banking: Bank of Imaginary Money, acct 0000 0000, branch 000000
Payment reference: HV-INV-0417`,
  },
  {
    key: 'booking',
    label: 'Booking confirmation',
    body: `BOOKING CONFIRMED — reference BKG-7Y2QW4

Guest: Mr Keanu Leaves
Email: keanu.leaves@example.com
Phone: +27 00 000 0143

Property: Hotel Calmfornia — Room 214, Sea-facing King
Check-in:  Fri 2 October 2026, from 14:00
Check-out: Mon 5 October 2026, by 10:00
Nights: 3     Adults: 2     Children: 0

Rate plan: Flexible, bed & breakfast
Nightly rate: R 3,250
Total: R 9,750 (incl. VAT)
Deposit paid: R 2,000 on 18 August 2026
Balance due on arrival: R 7,750

Cancellation: free until 48 hours before check-in.`,
  },
  {
    key: 'grn',
    label: 'Goods received (messy)',
    body: `GOODS RECEIVED NOTE

GRN no:
Received at: Kitchen store, Block C
Date: 11/08/26          Time: 06:45

Supplier: Lettuce Turnip The Beet
Driver: Brad Pitstop          Vehicle: CA 000-000

Items:
- Tomatoes, 4 crates - accepted
- Baby spinach, 6 kg - accepted
- Lemons, 2 crates - REJECTED (soft, returned with driver)

Temperature on arrival: 6.2 C
Checked by: signature illegible
PO reference: not supplied`,
  },
];

// The demo page argues a method, so the copy has to carry the method — the
// extraction itself is the least interesting thing on the page.
export const LAB = {
  label: 'Own work · live demo',
  title: 'Document in, checked data out',
  lede:
    'Reading an invoice with an LLM is a weekend project. Trusting the result '
    + 'enough to post it to a ledger is the actual work. This demo does the second '
    + 'thing, and shows you the machinery.',
  intro: [
    'Pick one of the three documents, or paste your own text, and extract it. The '
    + 'third document is deliberately messy — blank fields, an illegible signature, '
    + 'a missing reference — because that is what the post tray actually looks like.',
    'What comes back is not rendered until it has been checked. Every field has to '
    + 'arrive with a verbatim quote from the document, and that quote has to be '
    + 'findable in the text you sent. Anything that fails is shown as unverified '
    + 'rather than quietly presented as fact.',
  ],
  guarantees: [
    ['Evidence or nothing', 'Each value carries the exact substring it came from, and '
      + 'the browser confirms that substring really is in the document. A confident '
      + 'invention has nowhere to hide.'],
    ['Schema before render', 'The response is parsed and validated against a fixed '
      + 'shape first. A malformed reply produces a visible rejection, not a '
      + 'half-filled form.'],
    ['Absence is an answer', 'A field that is not in the document comes back empty. '
      + 'Most of the cost of a bad extraction pipeline is a plausible guess in a '
      + 'field nobody re-reads.'],
    ['The key stays server-side', 'The page calls my own endpoint, which holds the '
      + 'key, owns the prompt, and rate-limits by IP. The browser never sees any of it.'],
  ],
  limits: [
    'It reads text, not scans. A real deployment puts OCR in front of this, which is '
    + 'its own accuracy problem and its own budget.',
    'Confidence is the model reporting on itself. It is useful for triage and for '
    + 'routing to a human, and it is not a calibrated probability.',
    'One model, one pass. Production extraction at volume is worth doing as a cheap '
    + 'first pass with a stricter second pass on anything that fails the check.',
    'Send it invented text only. It goes to a third-party model, so the samples here '
    + 'are fictional and yours should be too.',
  ],
  closing:
    'The demo is small on purpose. What it is meant to show is the shape: a model in '
    + 'the middle, and checks on both sides of it that decide whether anyone is '
    + 'allowed to believe the answer.',
};

// The AI feature on this page is the only one a visitor can inspect for
// themselves, so it's stated as build decisions rather than as a claim about AI.
export const AI_PROOF = {
  label: 'Live on this page',
  title: 'The assistant in the corner is mine',
  body:
    'It answers from a fixed profile of my actual work. More to the point, it is '
    + 'built the way I would build an LLM feature for a client — not the way a demo '
    + 'gets built. Everything below is verifiable from the network tab.',
  points: [
    'API key never reaches the browser — server-side proxy',
    'Client sends a mode, never a prompt — allowlist lives server-side',
    'Per-IP, per-mode rate limit, so it cannot be farmed as a free LLM',
    'Grounded on a fixed profile — it says so when it does not know',
  ],
  stack: 'Gemini 2.5 Flash · Vercel serverless function · no key in the bundle',
};

export const CASE_STUDIES = {
  // The argument here is method, not product: how a model got chosen. Deliberately
  // carries no measured figures — the numbers belong to a client's audio, and a
  // benchmark quoted without its dataset is exactly the thing this case rejects.
  'speech-benchmark': {
    slug: 'speech-benchmark',
    chips: [
      { text: 'Applied AI', kind: 'on' },
      { text: 'In production', kind: 'live' },
    ],
    title: 'Choosing a speech model on evidence, not on a blog post',
    lede:
      'A call-analytics pipeline is only ever as good as its transcript. Before '
      + 'committing to one, I built a harness to measure the candidates on the audio '
      + 'the system would actually see.',
    meta: [
      ['Role', 'Design & build, end to end'],
      ['Domain', 'Call-centre operations'],
      ['Stack', 'Azure Cognitive Services · Whisper · Azure Functions · .NET 8'],
      ['Client work', 'Architecture and method only'],
    ],
    liveUrl: '',
    githubUrl: '',

    briefLabel: 'The problem',
    briefTitle: 'Why the default answer was not good enough',
    brief: [
      'The pipeline ingests call-centre audio, transcribes it, analyses it for topic '
      + 'and intent, categorises the result and stores it. Every stage after the first '
      + 'consumes the transcript, so a transcription error does not stay a transcription '
      + 'error — it becomes a wrong topic, a wrong category, and a number in a report '
      + 'that nobody can trace back.',
      'The obvious move is to pick whichever model the internet currently rates highest. '
      + 'The problem is that published benchmarks are run on clean, read speech. This '
      + 'system was going to see the opposite: real call-centre audio, telephony '
      + 'bandwidth, background noise, accents the published sets barely cover, and two '
      + 'people talking over each other. A leaderboard position earned on audiobooks '
      + 'predicts very little about that.',
      "So the choice needed evidence from this audio, not from someone else's.",
    ],

    structure: {
      visual: 'pipeline',
      lbl: 'Method',
      h2: 'A harness, then a decision',
      body:
        'The harness was a throwaway — its only job was to make the comparison fair '
        + 'and repeatable, so the decision could be defended later and revisited when '
        + 'the models moved.',
      diagramLabel: 'The pipeline the transcript feeds',
      diagramTag: 'five stages',
      caption: 'Everything downstream of stage two inherits whatever the transcript got wrong.',
      items: [
        ['Take a real sample', 'Calls representative of production — noisy, accented, '
          + 'overlapping, not the easy ones.'],
        ['Run every candidate over identical input', 'Same files, same order, same '
          + 'preprocessing, so the only variable is the model.'],
        ['Score on what the pipeline needs', 'Not just word accuracy — the terms that '
          + 'drive categorisation are worth more than the filler around them.'],
        ['Weigh the operational side', 'Cost per hour of audio, latency, throughput '
          + 'limits, and what happens on the day a model is deprecated.'],
      ],
    },

    decisionsTitle: 'The calls worth explaining',
    decisions: [
      {
        k: '01',
        title: 'Build a harness rather than trust the leaderboard',
        tension:
          'A harness is a day of work that ships nothing to the user, on a decision '
          + 'that feels like it should take an afternoon of reading.',
        did: 'Built it anyway, and ran the candidates over the same real call audio.',
        why:
          'The transcript is an input to four downstream stages. Getting it wrong is '
          + 'not one bug, it is a slow bias in every report the system produces — the '
          + 'kind nobody notices for months.',
      },
      {
        k: '02',
        title: 'Score on domain terms, not on average accuracy',
        tension:
          'Word error rate is one clean number, and a single number is much easier to '
          + 'take to a decision.',
        did: 'Weighted the words that actually drive topic and intent categorisation.',
        why:
          'A model can lose on average and still be better at exactly the words this '
          + 'system routes on. Average accuracy hides that completely.',
      },
      {
        k: '03',
        title: 'Treat cost and latency as first-class criteria',
        tension:
          'The most accurate model is the easy thing to argue for in a demo.',
        did: 'Scored accuracy, cost per hour of audio and latency together.',
        why:
          'This runs over every call, every day, indefinitely. A few points of accuracy '
          + 'is not worth a bill that makes the feature the first thing cut at the next '
          + 'budget review.',
      },
      {
        k: '04',
        title: 'Keep transcription behind a boundary',
        tension:
          'Calling the chosen SDK directly from the stage that needs it is less code.',
        did: 'Put transcription behind its own stage and its own interface.',
        why:
          "The benchmark answers today's question. Speech models move fast, so the "
          + 'result has a shelf life — swapping the engine had to be a stage change, '
          + 'not a pipeline rewrite.',
      },
    ],

    bugsLabel: 'What the harness caught',
    bugsTitle: 'The things that would not have shown up any other way',
    bugsBody:
      'Both were visible only because the comparison ran on real audio rather than on '
      + 'a published test set.',
    bugs: [
      {
        title: 'Average accuracy and useful accuracy disagreed',
        body:
          'Ranking the candidates by overall word accuracy and ranking them by accuracy '
          + 'on the terms that drive categorisation did not produce the same order. '
          + 'Optimising for the headline number would have quietly made the downstream '
          + 'classification worse.',
      },
      {
        title: 'The hard audio is not the average audio',
        body:
          'Accented and overlapping speech degraded the candidates by different amounts '
          + '— a gap that is invisible on a clean sample, and exactly the audio the '
          + 'system sees most of on a busy day.',
      },
    ],

    limitsTitle: 'What this does not claim',
    limits: [
      'The result is specific to this audio and this domain. Run the same harness on '
      + 'different calls and the winner can legitimately change.',
      'It is a decision from a point in time. Speech models move quickly enough that '
      + 'the honest lifespan of a benchmark like this is months, not years.',
      "No figures are published here. The measurements were taken on a client's call "
      + 'audio, and a benchmark number without its dataset is the thing this whole '
      + 'exercise exists to avoid.',
      'Transcription quality was the question. Diarisation and redaction were scoped '
      + 'separately.',
    ],

    closing:
      'Any competent engineer can wire up a speech API. The part worth paying for is '
      + 'knowing which one to wire up, and being able to show why.',
  },

  'portfolio-analytics': {
    slug: 'portfolio-analytics',
    chips: [
      { text: 'Data viz', kind: 'on' },
      { text: 'Public demo', kind: 'live' },
    ],
    title: 'A portfolio reporting dashboard, built to be read',
    lede:
      'Valuation, benchmark comparison, allocation and a full holdings book — for '
      + 'wealth managers and the clients who read their statements.',
    meta: [
      ['Role', 'Design & build, end to end'],
      ['Domain', 'Wealth & asset management'],
      ['Stack', 'React · Vite · Tailwind · hand-rolled SVG'],
      ['Data', 'Entirely synthetic'],
    ],
    liveUrl: '',
    githubUrl: '',

    brief: [
      'Portfolio reporting tools tend to fail in one of two directions. Either they show '
      + 'everything at once — a wall of numbers with no hierarchy, where finding the one figure '
      + 'you came for takes a minute — or they simplify so hard that a client cannot answer a '
      + 'follow-up question without emailing their manager.',
      'I work on financial systems, so this is a problem I watch people have. I wanted a '
      + 'reference build I could show without touching a client’s data or their interface, '
      + 'so every company, instrument and price in it is invented.',
    ],

    structure: {
      visual: 'dashboard',
      lbl: 'Structure',
      h2: 'Built around a reading order',
      body:
        'The layout answers four questions in the order people actually ask them. The '
        + 'first two are above the fold; the detail waits until it is wanted.',
      diagramLabel: 'Layout · numbered in reading order',
      diagramTag: 'own work',
      caption: 'Everything above the holdings table is answerable in about three seconds.',
      items: [
        ['What is it worth', 'One hero figure, and how it moved over the selected period.'],
        ['Did it beat the index', 'A single line against its benchmark, on a single axis.'],
        ['What is it made of', 'Allocation by asset class, then exposure by sector.'],
        ['Line by line', 'The full sortable holdings table, for the follow-up question.'],
      ],
    },

    decisions: [
      {
        k: 'DECISION 01',
        title: 'No charting library',
        tension: 'Recharts would have had this on screen in an afternoon.',
        did: 'Hand-rolled SVG for every chart.',
        why:
          'Every visual decision that follows — mark thickness, the gaps between stacked '
          + 'segments, how the crosshair snaps, where a label is allowed to sit — would '
          + 'otherwise be a fight with someone else’s defaults. It also keeps the whole '
          + 'app at 56 kB gzipped, most of which is React.',
      },
      {
        k: 'DECISION 02',
        title: 'The colours are validated, not chosen by eye',
        tension: '"These look different enough" is how unreadable charts get shipped.',
        did: 'Five categorical colours run through a contrast and colour-blindness validator, in both themes.',
        why:
          'Each clears a lightness band, a chroma floor and a colour-blind separation '
          + 'threshold. Three of the light-mode hues fall below 3:1 against the background — '
          + 'rather than swap them, every chart using them carries a visible label and figure, '
          + 'so colour never carries meaning alone.',
      },
      {
        k: 'DECISION 03',
        title: 'One axis, always',
        tension: 'Portfolio and benchmark are different magnitudes. The tempting fix is a second y-axis.',
        did: 'Rebase the benchmark to the portfolio’s opening value for the selected range.',
        why:
          'A dual-axis chart lets you slide two scales against each other until they tell '
          + 'whatever story you want. The alignment is arbitrary, so the chart invents a '
          + 'correlation the data does not contain.',
      },
      {
        k: 'DECISION 04',
        title: 'Everything derives from one source',
        tension: 'Faked dashboards fake each number separately, and stop reconciling the moment you touch a filter.',
        did: 'A daily price series per holding. Nothing else is authored.',
        why:
          'Totals, weights, allocation, sector exposure, daily moves and period returns are all '
          + 'computed from those series. Change the range or the mandate and every figure still '
          + 'adds up — which is the entire job of a reporting tool.',
      },
    ],

    bugs: [
      {
        title: 'The benchmark was quietly lying',
        body:
          'I first modelled the benchmark as its own random walk running alongside the '
          + 'portfolio. Two independent random walks drift apart without limit, and over three '
          + 'years mine had the portfolio finishing 18 percentage points ahead of its index — a '
          + 'number no real mandate would ever show. I rewrote it to model the active return '
          + 'instead: a small alpha plus tracking error, applied to the portfolio’s own '
          + 'path. The two lines now move together the way a portfolio and its benchmark '
          + 'actually do.',
      },
      {
        title: 'The page scrolled sideways on a phone',
        body:
          'The holdings table sits in its own horizontally-scrolling box, so it should never '
          + 'have affected the page. But grid items default to min-width:auto, which let the '
          + 'table’s intrinsic width stretch its column and push the whole document to '
          + '804px on a 375px screen. One line of CSS — and the kind of thing that only shows '
          + 'up if you actually open it on a phone.',
      },
    ],

    limits: [
      'Holdings are static — no rebalancing, contributions or withdrawals, so weights drift from target the way an unmanaged book would.',
      'Mandates are modelled as a tilt on holding weights rather than genuinely separate portfolios.',
      'No fee, tax or corporate-action handling.',
    ],

    closing:
      'The reason this one is worth showing is not the charts. It is that the numbers '
      + 'reconcile under every filter — which is the part clients notice only when it fails.',
  },
};

// No testimonials yet, so this band carries the trust instead. Every line has to
// be traceable to something on this page — these are restatements of shipped
// work, not claims that exist only here.
export const OUTCOMES = {
  heading: 'What that has actually produced',
  body:
    'No logos and no testimonials on this page yet — I would rather point at the '
    + 'work. Each of these is a restatement of a system described above.',
  lines: [
    'A payment platform live for four years, still maintained by the person who built it.',
    'Four gateways behind one internal interface — a fifth is an implementation, not a rewrite.',
    'A 49-project legacy solution being rebuilt as one platform, with no big-bang cutover.',
    'A speech model chosen on measured evidence from real call audio, not a vendor benchmark.',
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
