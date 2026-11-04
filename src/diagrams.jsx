// Architecture diagrams — hand-authored inline SVG.
//
// Deliberately no mermaid/d3: these are three fixed diagrams, and a rendering
// library would cost ~1MB of bundle to draw what a few hundred lines of SVG
// already does, with less control over the palette.
//
// Sanitisation rule for everything in this file: shapes and roles only. No
// client name, no product UI, no real endpoints, table names, or schema.

const M = 'Cascadia Mono, Consolas, monospace';

/* ── Hero: a payment travelling from guest to ledger ───────────────────── */
export function PaymentFlow() {
  return (
    <svg
      viewBox="0 0 440 268"
      width="100%"
      style={{ minWidth: 400 }}
      role="img"
      aria-label="A guest payment travels from a hosted page through a routing layer to one of four gateways, then into reconciliation and the ledger. A retry and expiry job closes anything left open."
    >
      <g fontFamily={M} fontSize="8.5">
        <rect x="6" y="112" width="64" height="32" rx="3" fill="#151518" stroke="#34344a" />
        <text x="38" y="132" fill="#f1f1f6" textAnchor="middle">GUEST</text>

        <rect x="98" y="112" width="80" height="32" rx="3" fill="#151518" stroke="#4de1ff" />
        <text x="138" y="126" fill="#f1f1f6" textAnchor="middle">HOSTED</text>
        <text x="138" y="137" fill="#a3a3b8" textAnchor="middle">PAY PAGE</text>

        <rect x="206" y="102" width="76" height="52" rx="3" fill="#1a1a1d" stroke="#9b8cff" />
        <text x="244" y="122" fill="#f1f1f6" textAnchor="middle">ROUTER</text>
        <text x="244" y="134" fill="#9b8cff" textAnchor="middle">1 interface</text>
        <text x="244" y="146" fill="#8a8aa3" textAnchor="middle">n gateways</text>

        <rect x="316" y="34" width="66" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="349" y="49" fill="#a3a3b8" textAnchor="middle">Cardigan</text>
        <rect x="316" y="66" width="66" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="349" y="81" fill="#a3a3b8" textAnchor="middle">Swipely</text>
        <rect x="316" y="116" width="66" height="24" rx="2" fill="#202023" stroke="#4de1ff" />
        <text x="349" y="131" fill="#4de1ff" textAnchor="middle">Coinflip</text>
        <rect x="316" y="148" width="66" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="349" y="163" fill="#a3a3b8" textAnchor="middle">Tapdance</text>

        <rect x="206" y="204" width="76" height="32" rx="3" fill="#151518" stroke="#2fd39b" />
        <text x="244" y="218" fill="#2fd39b" textAnchor="middle">RECONCILE</text>
        <text x="244" y="229" fill="#8a8aa3" textAnchor="middle">&#8594; ledger</text>

        <rect x="90" y="204" width="88" height="32" rx="3" fill="#151518" stroke="#262629" />
        <text x="134" y="218" fill="#a3a3b8" textAnchor="middle">RETRY /</text>
        <text x="134" y="229" fill="#a3a3b8" textAnchor="middle">EXPIRY JOB</text>

        <text x="298" y="98" fill="#8a8aa3" fontSize="7">VCC</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M70 128 H98" stroke="#34344a" strokeWidth="1.2" />
        <path d="M178 128 H206" stroke="#34344a" strokeWidth="1.2" />
        <path
          d="M282 128 H300 M300 128 V46 H316 M300 128 V78 H316 M300 128 H316 M300 128 V160 H316"
          stroke="#262629"
          strokeWidth="1.2"
        />
        <path d="M244 154 V204" stroke="#34344a" strokeWidth="1.2" />
        <path d="M206 220 H178" stroke="#262629" strokeWidth="1.2" strokeDasharray="2 4" />
        <path d="M134 204 V144" stroke="#262629" strokeWidth="1.2" strokeDasharray="2 4" />

        <path className="flow" d="M70 128 H98 M178 128 H206" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow" d="M282 128 H316" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M244 154 V204" stroke="#2fd39b" strokeWidth="2" />
      </g>

      <circle className="ping" cx="349" cy="128" r="12" fill="none" stroke="#4de1ff" strokeWidth="1" />
    </svg>
  );
}

/* ── Hero: the shape most of this work takes, whatever the domain ──────── */
/* Deliberately generic. The hero used to show a payment flow, which read as
   "payments engineer" to anyone who wasn't shopping for payments. Payments is
   now one external system among four here, and gets its own diagram further
   down the page where the detail belongs. */
export function SystemMap() {
  return (
    <svg
      viewBox="0 0 440 268"
      width="100%"
      style={{ minWidth: 400 }}
      role="img"
      aria-label="Users reach a web app, which talks to an API that owns the business rules. One integration layer sits between that and the external systems it depends on — payments, CRM or ERP, vendor APIs and legacy databases. Data and an audit trail sit below, and background jobs and alerting close the loop."
    >
      <g fontFamily={M} fontSize="8.5">
        <rect x="6" y="110" width="62" height="36" rx="3" fill="#151518" stroke="#34344a" />
        <text x="37" y="127" fill="#f1f1f6" textAnchor="middle">USERS</text>
        <text x="37" y="138" fill="#8a8aa3" textAnchor="middle" fontSize="7">web · mobile</text>

        <rect x="94" y="98" width="86" height="60" rx="3" fill="#151518" stroke="#4de1ff" />
        <text x="137" y="119" fill="#f1f1f6" textAnchor="middle">APP</text>
        <text x="137" y="132" fill="#4de1ff" textAnchor="middle" fontSize="7.5">Next.js + .NET</text>
        <text x="137" y="145" fill="#8a8aa3" textAnchor="middle" fontSize="7">rules live here</text>

        <rect x="208" y="98" width="76" height="60" rx="3" fill="#1a1a1d" stroke="#9b8cff" />
        <text x="246" y="119" fill="#f1f1f6" textAnchor="middle" fontSize="7.5">INTEGRATION</text>
        <text x="246" y="132" fill="#9b8cff" textAnchor="middle" fontSize="7.5">one interface</text>
        <text x="246" y="145" fill="#8a8aa3" textAnchor="middle" fontSize="7">n systems</text>

        <rect x="318" y="34" width="68" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="352" y="49" fill="#a3a3b8" textAnchor="middle" fontSize="7.5">PAYMENTS</text>
        <rect x="318" y="66" width="68" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="352" y="81" fill="#a3a3b8" textAnchor="middle" fontSize="7.5">CRM / ERP</text>
        <rect x="318" y="116" width="68" height="24" rx="2" fill="#202023" stroke="#4de1ff" />
        <text x="352" y="131" fill="#4de1ff" textAnchor="middle" fontSize="7.5">VENDOR API</text>
        <rect x="318" y="148" width="68" height="24" rx="2" fill="#151518" stroke="#262629" />
        <text x="352" y="163" fill="#a3a3b8" textAnchor="middle" fontSize="7.5">LEGACY DB</text>

        <rect x="208" y="204" width="76" height="32" rx="3" fill="#151518" stroke="#2fd39b" />
        <text x="246" y="218" fill="#2fd39b" textAnchor="middle">DATA</text>
        <text x="246" y="229" fill="#8a8aa3" textAnchor="middle" fontSize="7.5">+ audit trail</text>

        <rect x="90" y="204" width="88" height="32" rx="3" fill="#151518" stroke="#262629" />
        <text x="134" y="218" fill="#a3a3b8" textAnchor="middle">JOBS /</text>
        <text x="134" y="229" fill="#a3a3b8" textAnchor="middle">ALERTS</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M68 128 H94" stroke="#34344a" strokeWidth="1.2" />
        <path d="M180 128 H208" stroke="#34344a" strokeWidth="1.2" />
        <path
          d="M284 128 H302 M302 128 V46 H318 M302 128 V78 H318 M302 128 H318 M302 128 V160 H318"
          stroke="#262629"
          strokeWidth="1.2"
        />
        <path d="M246 158 V204" stroke="#34344a" strokeWidth="1.2" />
        <path d="M208 220 H178" stroke="#262629" strokeWidth="1.2" strokeDasharray="2 4" />
        <path d="M134 204 V158" stroke="#262629" strokeWidth="1.2" strokeDasharray="2 4" />

        <path className="flow" d="M68 128 H94 M180 128 H208" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow" d="M284 128 H318" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M246 158 V204" stroke="#2fd39b" strokeWidth="2" />
      </g>

      <circle className="ping" cx="352" cy="128" r="12" fill="none" stroke="#4de1ff" strokeWidth="1" />
    </svg>
  );
}

/* ── Migration: what it was, what it becomes ───────────────────────────── */
export function MigrationDiagram() {
  return (
    <svg
      viewBox="0 0 420 190"
      width="100%"
      style={{ minWidth: 380 }}
      role="img"
      aria-label="The legacy architecture used SOAP, file drops and polling into one shared database across roughly 49 projects. The rebuild routes a vendor REST API through a service bus with deduplication and ordering, into isolated vertical slices."
    >
      <g fontFamily={M} fontSize="8">
        <text x="8" y="14" fill="#e8734a" letterSpacing="1.5">LEGACY</text>
        <rect x="8" y="24" width="72" height="22" rx="2" fill="#1d1512" stroke="#e8734a" opacity=".85" />
        <text x="44" y="38" fill="#e8734a" textAnchor="middle">SOAP</text>
        <rect x="8" y="52" width="72" height="22" rx="2" fill="#1d1512" stroke="#e8734a" opacity=".85" />
        <text x="44" y="66" fill="#e8734a" textAnchor="middle">FILE DROP</text>
        <rect x="8" y="80" width="72" height="22" rx="2" fill="#1d1512" stroke="#e8734a" opacity=".85" />
        <text x="44" y="94" fill="#e8734a" textAnchor="middle">POLLING</text>
        <rect x="8" y="118" width="72" height="40" rx="2" fill="#18181b" stroke="#8a8aa3" />
        <text x="44" y="134" fill="#a3a3b8" textAnchor="middle">49 PROJECTS</text>
        <text x="44" y="147" fill="#8a8aa3" textAnchor="middle">shared DB</text>

        <line x1="112" y1="10" x2="112" y2="178" stroke="#262629" strokeDasharray="3 5" />

        <text x="132" y="14" fill="#9b8cff" letterSpacing="1.5">REBUILD</text>
        <rect x="132" y="70" width="74" height="34" rx="2" fill="#151518" stroke="#4de1ff" />
        <text x="169" y="84" fill="#4de1ff" textAnchor="middle">REST API</text>
        <text x="169" y="96" fill="#8a8aa3" textAnchor="middle">vendor</text>

        <rect x="232" y="70" width="74" height="34" rx="2" fill="#222225" stroke="#9b8cff" />
        <text x="269" y="84" fill="#9b8cff" textAnchor="middle">SERVICE BUS</text>
        <text x="269" y="96" fill="#8a8aa3" textAnchor="middle">dedup+order</text>

        <rect x="332" y="26" width="80" height="26" rx="2" fill="#151518" stroke="#262629" />
        <text x="372" y="42" fill="#a3a3b8" textAnchor="middle">GUESTS</text>
        <rect x="332" y="60" width="80" height="26" rx="2" fill="#151518" stroke="#262629" />
        <text x="372" y="76" fill="#a3a3b8" textAnchor="middle">RESERVATIONS</text>
        <rect x="332" y="94" width="80" height="26" rx="2" fill="#202023" stroke="#4de1ff" />
        <text x="372" y="110" fill="#4de1ff" textAnchor="middle">INVOICING</text>
        <rect x="332" y="128" width="80" height="26" rx="2" fill="#151518" stroke="#262629" />
        <text x="372" y="144" fill="#8a8aa3" textAnchor="middle">+ n slices</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M80 35 H96 V138 H80" stroke="#3b2a24" strokeWidth="1" />
        <path d="M80 63 H96" stroke="#3b2a24" strokeWidth="1" />
        <path d="M80 91 H96" stroke="#3b2a24" strokeWidth="1" />
        <path d="M206 87 H232" stroke="#34344a" strokeWidth="1.2" />
        <path
          d="M306 87 H320 M320 87 V39 H332 M320 87 V73 H332 M320 87 H332 M320 87 V141 H332"
          stroke="#262629"
          strokeWidth="1.2"
        />
        <path className="flow" d="M206 87 H232" stroke="#9b8cff" strokeWidth="2" />
        <path className="flow slow" d="M320 87 H332" stroke="#4de1ff" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ── AI pipeline: five stages, independent failure ─────────────────────── */
export function PipelineDiagram() {
  return (
    <svg
      viewBox="0 0 420 150"
      width="100%"
      style={{ minWidth: 380 }}
      role="img"
      aria-label="A five-stage pipeline: ingest, transcribe, analyse, categorise, store. Each stage is an independent function over shared blob storage, and a benchmark harness feeds the transcribe stage."
    >
      <g fontFamily={M} fontSize="7.5">
        <rect x="6" y="46" width="70" height="30" rx="2" fill="#151518" stroke="#34344a" />
        <text x="41" y="65" fill="#a3a3b8" textAnchor="middle">INGEST</text>
        <rect x="90" y="46" width="70" height="30" rx="2" fill="#202023" stroke="#4de1ff" />
        <text x="125" y="60" fill="#4de1ff" textAnchor="middle">TRANSCRIBE</text>
        <text x="125" y="70" fill="#8a8aa3" textAnchor="middle">speech</text>
        <rect x="174" y="46" width="70" height="30" rx="2" fill="#222225" stroke="#9b8cff" />
        <text x="209" y="60" fill="#9b8cff" textAnchor="middle">ANALYSE</text>
        <text x="209" y="70" fill="#8a8aa3" textAnchor="middle">topic+intent</text>
        <rect x="258" y="46" width="70" height="30" rx="2" fill="#151518" stroke="#34344a" />
        <text x="293" y="65" fill="#a3a3b8" textAnchor="middle">CATEGORISE</text>
        <rect x="342" y="46" width="70" height="30" rx="2" fill="#151518" stroke="#2fd39b" />
        <text x="377" y="65" fill="#2fd39b" textAnchor="middle">STORE</text>

        <rect x="90" y="8" width="70" height="22" rx="2" fill="#0e0e15" stroke="#262629" strokeDasharray="3 3" />
        <text x="125" y="22" fill="#8a8aa3" textAnchor="middle">BENCHMARK</text>

        <rect x="6" y="108" width="406" height="26" rx="2" fill="#0c0c13" stroke="#262629" />
        <text x="209" y="125" fill="#8a8aa3" textAnchor="middle">
          BLOB STORAGE — audio in, artefacts out, every stage idempotent
        </text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M76 61 H90 M160 61 H174 M244 61 H258 M328 61 H342" stroke="#34344a" strokeWidth="1.2" />
        <path d="M125 30 V46" stroke="#262629" strokeWidth="1" strokeDasharray="2 3" />
        <path
          d="M41 76 V108 M125 76 V108 M209 76 V108 M293 76 V108 M377 76 V108"
          stroke="#19191c"
          strokeWidth="1"
        />
        <path className="flow" d="M76 61 H90 M160 61 H174" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M244 61 H258 M328 61 H342" stroke="#2fd39b" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ── Case study: the dashboard's reading order ──────────────────────────────
   Own work, not client work — but drawn to the same rule as everything else in
   this file: shapes and roles, no screenshot standing in for an argument. The
   argument here is the order the eye moves in, so that is what is numbered. */
export function DashboardLayout() {
  const panel = (x, y, w, h, lead) => (
    <rect
      x={x} y={y} width={w} height={h} rx="3"
      fill={lead ? '#202023' : '#151518'}
      stroke={lead ? '#4de1ff' : '#262629'}
    />
  );

  const step = (x, y, n) => (
    <g>
      <circle cx={x} cy={y} r="9" fill="#4de1ff" />
      <text x={x} y={y + 3} fill="#07070b" textAnchor="middle" fontSize="9" fontWeight="700">
        {n}
      </text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 452 250"
      width="100%"
      style={{ minWidth: 400 }}
      role="img"
      aria-label="The dashboard layout, numbered in the order a reader moves through it: total value, benchmark comparison, allocation and sector mix, then the holdings table."
    >
      <g fontFamily={M} fontSize="8.5">
        {/* filter row — scopes everything below it */}
        <rect x="6" y="6" width="136" height="18" rx="2" fill="#0c0c13" stroke="#262629" />
        <text x="14" y="18" fill="#8a8aa3">range · mandate</text>

        {/* stat tiles, first one leading */}
        {panel(6, 32, 104, 44, true)}
        <text x="16" y="47" fill="#a3a3b8" fontSize="7.5">TOTAL VALUE</text>
        <text x="16" y="66" fill="#f1f1f6" fontSize="15" fontWeight="700">R52.8m</text>
        {panel(118, 32, 100, 44)}
        {panel(226, 32, 100, 44)}
        {panel(334, 32, 100, 44)}
        {step(110, 32, 1)}

        {/* performance chart */}
        {panel(6, 86, 272, 90, true)}
        <text x="16" y="101" fill="#a3a3b8" fontSize="7.5">PERFORMANCE vs BENCHMARK</text>
        {step(278, 88, 2)}

        {/* allocation */}
        {panel(286, 86, 148, 90)}
        <text x="296" y="101" fill="#a3a3b8" fontSize="7.5">ALLOCATION</text>
        <rect x="296" y="108" width="44" height="9" rx="1.5" fill="#4de1ff" />
        <rect x="342" y="108" width="34" height="9" rx="1.5" fill="#9b8cff" />
        <rect x="378" y="108" width="24" height="9" rx="1.5" fill="#2fd39b" />
        <rect x="404" y="108" width="20" height="9" rx="1.5" fill="#e8734a" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="296" y={126 + i * 13} width="6" height="6" rx="1.5"
              fill={['#4de1ff', '#9b8cff', '#2fd39b'][i]} />
            <rect x="308" y={128 + i * 13} width="62" height="3" rx="1.5" fill="#262629" />
            <rect x="392" y={128 + i * 13} width="30" height="3" rx="1.5" fill="#262629" />
          </g>
        ))}
        {step(434, 88, 3)}

        {/* sector + holdings */}
        {panel(6, 186, 130, 58)}
        <text x="16" y="201" fill="#a3a3b8" fontSize="7.5">SECTOR</text>
        {[70, 50, 34].map((w, i) => (
          <rect key={i} x="16" y={208 + i * 11} width={w} height="5" rx="2.5"
            fill="#4de1ff" opacity={0.75 - i * 0.18} />
        ))}

        {panel(144, 186, 290, 58)}
        <text x="154" y="201" fill="#a3a3b8" fontSize="7.5">HOLDINGS — SORTABLE</text>
        {[0, 1, 2].map((r) => (
          <g key={r}>
            {[154, 232, 292, 352, 402].map((x, c) => (
              <rect key={c} x={x} y={209 + r * 10} width={c === 0 ? 62 : 42} height="3.5" rx="1.75"
                fill="#262629" />
            ))}
          </g>
        ))}
        {step(434, 188, 4)}
      </g>

      <g fill="none" strokeLinecap="round">
        {/* the portfolio line, and the benchmark trailing it */}
        <path d="M18 158 L48 148 L78 152 L108 134 L138 140 L168 122 L198 128 L228 110 L262 116"
          stroke="#4de1ff" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M18 163 L48 157 L78 159 L108 149 L138 152 L168 142 L198 146 L228 135 L262 139"
          stroke="#8a8aa3" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="262" cy="116" r="2.6" fill="#4de1ff" stroke="#202023" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   The four systems below used to be text-only cards. Same sanitisation rule
   as everything above: shapes and roles, no client name, no product UI.
   ══════════════════════════════════════════════════════════════════════════ */

/* ── Middleware: two systems of record kept in agreement ───────────────── */
export function MiddlewareDiagram() {
  const entity = (x, label) => (
    <g key={label}>
      <rect x={x} y="112" width="96" height="24" rx="2" fill="#0c0c13" stroke="#262629" />
      <text x={x + 48} y="127" fill="#8a8aa3" textAnchor="middle">{label}</text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 420 150" width="100%" style={{ minWidth: 380 }} role="img"
      aria-label="A middleware layer sits between a property-management system and a CRM, keeping guest, company, revenue and invoicing records in agreement in both directions. An operations console reads from the middleware rather than from either system directly."
    >
      <g fontFamily={M} fontSize="7.5">
        <rect x="150" y="6" width="120" height="22" rx="2" fill="#0e0e15" stroke="#34344a" />
        <text x="210" y="20" fill="#a3a3b8" textAnchor="middle">OPS CONSOLE</text>

        <rect x="6" y="52" width="84" height="38" rx="2" fill="#151518" stroke="#34344a" />
        <text x="48" y="68" fill="#a3a3b8" textAnchor="middle">PMS</text>
        <text x="48" y="80" fill="#8a8aa3" textAnchor="middle">system of record</text>

        <rect x="150" y="46" width="120" height="50" rx="3" fill="#202023" stroke="#4de1ff" />
        <text x="210" y="65" fill="#4de1ff" textAnchor="middle">MIDDLEWARE</text>
        <text x="210" y="77" fill="#8a8aa3" textAnchor="middle">mapping · conflict rules</text>
        <text x="210" y="88" fill="#8a8aa3" textAnchor="middle">one contract each side</text>

        <rect x="330" y="52" width="84" height="38" rx="2" fill="#151518" stroke="#34344a" />
        <text x="372" y="68" fill="#a3a3b8" textAnchor="middle">CRM</text>
        <text x="372" y="80" fill="#8a8aa3" textAnchor="middle">system of record</text>

        {[['GUESTS', 6], ['COMPANIES', 110], ['REVENUE', 214], ['INVOICING', 318]]
          .map(([l, x]) => entity(x, l))}
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M90 71 H150 M270 71 H330" stroke="#34344a" strokeWidth="1.2" />
        <path d="M210 28 V46" stroke="#262629" strokeWidth="1" strokeDasharray="2 3" />
        <path d="M54 112 V96 M158 112 V96 M262 112 V96 M366 112 V96"
          stroke="#19191c" strokeWidth="1" />
        <path className="flow" d="M90 71 H150" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M330 71 H270" stroke="#2fd39b" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ── Extension: adding capability to software you do not own ───────────── */
export function ExtensionDiagram() {
  const cap = (x, label) => (
    <g key={label}>
      <rect x={x} y="116" width="74" height="22" rx="2" fill="#0c0c13" stroke="#262629" />
      <text x={x + 37} y="130" fill="#8a8aa3" textAnchor="middle">{label}</text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 420 150" width="100%" style={{ minWidth: 380 }} role="img"
      aria-label="A Manifest V3 extension renders its own panel on top of a third-party property-management web app the team does not own. A guest-facing kiosk pushes over a realtime channel into that panel, so a kiosk action appears on the staff screen without a refresh."
    >
      <g fontFamily={M} fontSize="7.5">
        <text x="6" y="14" fill="#8a8aa3">FRONT-DESK BROWSER — vendor software, not ours</text>

        <rect x="6" y="22" width="408" height="76" rx="3" fill="#0c0c13" stroke="#262629" />
        <text x="18" y="40" fill="#a3a3b8">VENDOR PMS WEB APP</text>
        <text x="18" y="52" fill="#8a8aa3">no source access · no API for this</text>

        <rect x="248" y="32" width="156" height="56" rx="3" fill="#222225" stroke="#9b8cff"
          strokeDasharray="4 3" />
        <text x="326" y="52" fill="#9b8cff" textAnchor="middle">EXTENSION PANEL</text>
        <text x="326" y="64" fill="#8a8aa3" textAnchor="middle">injected · MV3 content script</text>
        <text x="326" y="76" fill="#8a8aa3" textAnchor="middle">owns its own state</text>

        <rect x="6" y="112" width="70" height="30" rx="2" fill="#151518" stroke="#2fd39b" />
        <text x="41" y="126" fill="#2fd39b" textAnchor="middle">KIOSK</text>
        <text x="41" y="137" fill="#8a8aa3" textAnchor="middle">guest side</text>

        {[['DOC CAPTURE', 176], ['ID SCAN', 256], ['E-SIGNATURE', 336]].map(([l, x]) => cap(x, l))}
        <text x="199" y="66" fill="#8a8aa3" fontSize="6.5" textAnchor="middle">realtime</text>
      </g>

      {/* the kiosk pushes into the panel through the gap under the vendor app's text,
          and the panel feeds its three capabilities over one bus — no line crosses a box */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M76 120 H150 V72 H248" stroke="#34344a" strokeWidth="1.2" strokeDasharray="3 3" />
        <path className="flow" d="M76 120 H150 V72 H248" stroke="#2fd39b" strokeWidth="2" />
        <path className="flow slow" d="M326 88 V106 M213 106 H373 M213 106 V116 M293 106 V116 M373 106 V116"
          stroke="#9b8cff" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ── Realtime: the failure that matters is a missed order ──────────────── */
export function RealtimeDiagram() {
  return (
    <svg
      viewBox="0 0 420 150" width="100%" style={{ minWidth: 380 }} role="img"
      aria-label="A store webhook posts an order to an Express API, which writes it to Postgres and pushes it to a dashboard over a socket. An acknowledge-and-deduplicate gate sits between them, so a repeated delivery is collapsed and an unacknowledged order is pushed again rather than lost."
    >
      <g fontFamily={M} fontSize="7.5">
        <rect x="6" y="20" width="80" height="32" rx="2" fill="#151518" stroke="#34344a" />
        <text x="46" y="36" fill="#a3a3b8" textAnchor="middle">STORE</text>
        <text x="46" y="47" fill="#8a8aa3" textAnchor="middle">webhook out</text>

        <rect x="130" y="20" width="94" height="32" rx="2" fill="#202023" stroke="#4de1ff" />
        <text x="177" y="36" fill="#4de1ff" textAnchor="middle">EXPRESS API</text>
        <text x="177" y="47" fill="#8a8aa3" textAnchor="middle">receives · validates</text>

        <rect x="268" y="20" width="80" height="32" rx="2" fill="#151518" stroke="#2fd39b" />
        <text x="308" y="36" fill="#2fd39b" textAnchor="middle">POSTGRES</text>
        <text x="308" y="47" fill="#8a8aa3" textAnchor="middle">durable first</text>

        <rect x="130" y="72" width="94" height="30" rx="2" fill="#0e0e15" stroke="#34344a"
          strokeDasharray="4 3" />
        <text x="177" y="86" fill="#a3a3b8" textAnchor="middle">ACK + DEDUPE</text>
        <text x="177" y="97" fill="#8a8aa3" textAnchor="middle">idempotency key</text>

        <rect x="130" y="118" width="94" height="26" rx="2" fill="#151518" stroke="#34344a" />
        <text x="177" y="134" fill="#a3a3b8" textAnchor="middle">DASHBOARD</text>

        <text x="240" y="118" fill="#8a8aa3">unacknowledged is pushed</text>
        <text x="240" y="130" fill="#8a8aa3">again, never dropped — a</text>
        <text x="240" y="142" fill="#8a8aa3">duplicate beats a miss.</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M86 36 H130 M224 36 H268" stroke="#34344a" strokeWidth="1.2" />
        <path d="M177 52 V72 M177 102 V118" stroke="#262629" strokeWidth="1" />
        <path className="flow" d="M86 36 H130" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M224 36 H268" stroke="#2fd39b" strokeWidth="2" />
        <path className="flow slow" d="M177 102 V118" stroke="#4de1ff" strokeWidth="2" />
      </g>
    </svg>
  );
}

/* ── Reviews: a report nobody reads, turned into assigned work ──────────── */
export function ReviewsDiagram() {
  return (
    <svg
      viewBox="0 0 420 150" width="100%" style={{ minWidth: 380 }} role="img"
      aria-label="Satisfaction responses are pulled from a third-party review platform on a schedule and passed through a score gate. A passing score is recorded and stops there; a low score opens a ticket, routes it to the owning team and notifies them, so the feedback becomes assigned work rather than a report."
    >
      <g fontFamily={M} fontSize="7.5">
        <rect x="6" y="56" width="86" height="36" rx="2" fill="#151518" stroke="#34344a" />
        <text x="49" y="72" fill="#a3a3b8" textAnchor="middle">REVIEW</text>
        <text x="49" y="84" fill="#a3a3b8" textAnchor="middle">PLATFORM</text>

        <rect x="140" y="52" width="92" height="44" rx="3" fill="#202023" stroke="#4de1ff" />
        <text x="186" y="71" fill="#4de1ff" textAnchor="middle">SCORE GATE</text>
        <text x="186" y="84" fill="#8a8aa3" textAnchor="middle">one threshold</text>

        <rect x="286" y="14" width="128" height="30" rx="2" fill="#0c0c13" stroke="#262629" />
        <text x="350" y="27" fill="#8a8aa3" textAnchor="middle">PASSING — recorded,</text>
        <text x="350" y="38" fill="#8a8aa3" textAnchor="middle">no action, no noise</text>

        <rect x="286" y="62" width="128" height="32" rx="2" fill="#2a1512" stroke="#e8734a" />
        <text x="350" y="77" fill="#e8734a" textAnchor="middle">LOW — TICKET OPENED</text>
        <text x="350" y="89" fill="#8a8aa3" textAnchor="middle">routed to the owning team</text>

        <rect x="286" y="110" width="128" height="30" rx="2" fill="#151518" stroke="#2fd39b" />
        <text x="350" y="124" fill="#2fd39b" textAnchor="middle">NOTIFIED + IN A QUEUE</text>
        <text x="350" y="135" fill="#8a8aa3" textAnchor="middle">someone owns it by name</text>

        <text x="98" y="112" fill="#8a8aa3">poll · scheduled</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M92 74 H140" stroke="#34344a" strokeWidth="1.2" />
        <path d="M232 64 H260 V29 H286" stroke="#262629" strokeWidth="1" />
        <path d="M232 82 H260 V78 H286" stroke="#34344a" strokeWidth="1.2" />
        <path d="M350 94 V110" stroke="#262629" strokeWidth="1" />
        <path className="flow" d="M92 74 H140" stroke="#4de1ff" strokeWidth="2" />
        <path className="flow slow" d="M260 78 H286" stroke="#e8734a" strokeWidth="2" />
        <path className="flow slow" d="M350 94 V110" stroke="#2fd39b" strokeWidth="2" />
      </g>
    </svg>
  );
}
