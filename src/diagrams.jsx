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
        <rect x="6" y="112" width="64" height="32" rx="3" fill="#101d2e" stroke="#27405e" />
        <text x="38" y="132" fill="#e4ebf4" textAnchor="middle">GUEST</text>

        <rect x="98" y="112" width="80" height="32" rx="3" fill="#101d2e" stroke="#3aa8f0" />
        <text x="138" y="126" fill="#e4ebf4" textAnchor="middle">HOSTED</text>
        <text x="138" y="137" fill="#8ba2bf" textAnchor="middle">PAY PAGE</text>

        <rect x="206" y="102" width="76" height="52" rx="3" fill="#132339" stroke="#a78bfa" />
        <text x="244" y="122" fill="#e4ebf4" textAnchor="middle">ROUTER</text>
        <text x="244" y="134" fill="#a78bfa" textAnchor="middle">1 interface</text>
        <text x="244" y="146" fill="#546d8a" textAnchor="middle">n gateways</text>

        <rect x="316" y="34" width="66" height="24" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="349" y="49" fill="#8ba2bf" textAnchor="middle">PayU</text>
        <rect x="316" y="66" width="66" height="24" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="349" y="81" fill="#8ba2bf" textAnchor="middle">Ozow</text>
        <rect x="316" y="116" width="66" height="24" rx="2" fill="#0f2740" stroke="#3aa8f0" />
        <text x="349" y="131" fill="#3aa8f0" textAnchor="middle">PayFlex</text>
        <rect x="316" y="148" width="66" height="24" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="349" y="163" fill="#8ba2bf" textAnchor="middle">Turnstay</text>

        <rect x="206" y="204" width="76" height="32" rx="3" fill="#101d2e" stroke="#2fd39b" />
        <text x="244" y="218" fill="#2fd39b" textAnchor="middle">RECONCILE</text>
        <text x="244" y="229" fill="#546d8a" textAnchor="middle">&#8594; ledger</text>

        <rect x="90" y="204" width="88" height="32" rx="3" fill="#101d2e" stroke="#1b2c42" />
        <text x="134" y="218" fill="#8ba2bf" textAnchor="middle">RETRY /</text>
        <text x="134" y="229" fill="#8ba2bf" textAnchor="middle">EXPIRY JOB</text>

        <text x="298" y="98" fill="#546d8a" fontSize="7">VCC</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M70 128 H98" stroke="#27405e" strokeWidth="1.2" />
        <path d="M178 128 H206" stroke="#27405e" strokeWidth="1.2" />
        <path
          d="M282 128 H300 M300 128 V46 H316 M300 128 V78 H316 M300 128 H316 M300 128 V160 H316"
          stroke="#1b2c42"
          strokeWidth="1.2"
        />
        <path d="M244 154 V204" stroke="#27405e" strokeWidth="1.2" />
        <path d="M206 220 H178" stroke="#1b2c42" strokeWidth="1.2" strokeDasharray="2 4" />
        <path d="M134 204 V144" stroke="#1b2c42" strokeWidth="1.2" strokeDasharray="2 4" />

        <path className="flow" d="M70 128 H98 M178 128 H206" stroke="#3aa8f0" strokeWidth="2" />
        <path className="flow" d="M282 128 H316" stroke="#3aa8f0" strokeWidth="2" />
        <path className="flow slow" d="M244 154 V204" stroke="#2fd39b" strokeWidth="2" />
      </g>

      <circle className="ping" cx="349" cy="128" r="12" fill="none" stroke="#3aa8f0" strokeWidth="1" />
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
        <rect x="8" y="118" width="72" height="40" rx="2" fill="#151d28" stroke="#546d8a" />
        <text x="44" y="134" fill="#8ba2bf" textAnchor="middle">49 PROJECTS</text>
        <text x="44" y="147" fill="#546d8a" textAnchor="middle">shared DB</text>

        <line x1="112" y1="10" x2="112" y2="178" stroke="#1b2c42" strokeDasharray="3 5" />

        <text x="132" y="14" fill="#a78bfa" letterSpacing="1.5">REBUILD</text>
        <rect x="132" y="70" width="74" height="34" rx="2" fill="#101d2e" stroke="#3aa8f0" />
        <text x="169" y="84" fill="#3aa8f0" textAnchor="middle">REST API</text>
        <text x="169" y="96" fill="#546d8a" textAnchor="middle">vendor</text>

        <rect x="232" y="70" width="74" height="34" rx="2" fill="#151d38" stroke="#a78bfa" />
        <text x="269" y="84" fill="#a78bfa" textAnchor="middle">SERVICE BUS</text>
        <text x="269" y="96" fill="#546d8a" textAnchor="middle">dedup+order</text>

        <rect x="332" y="26" width="80" height="26" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="372" y="42" fill="#8ba2bf" textAnchor="middle">GUESTS</text>
        <rect x="332" y="60" width="80" height="26" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="372" y="76" fill="#8ba2bf" textAnchor="middle">RESERVATIONS</text>
        <rect x="332" y="94" width="80" height="26" rx="2" fill="#0f2740" stroke="#3aa8f0" />
        <text x="372" y="110" fill="#3aa8f0" textAnchor="middle">INVOICING</text>
        <rect x="332" y="128" width="80" height="26" rx="2" fill="#101d2e" stroke="#1b2c42" />
        <text x="372" y="144" fill="#546d8a" textAnchor="middle">+ n slices</text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M80 35 H96 V138 H80" stroke="#3b2a24" strokeWidth="1" />
        <path d="M80 63 H96" stroke="#3b2a24" strokeWidth="1" />
        <path d="M80 91 H96" stroke="#3b2a24" strokeWidth="1" />
        <path d="M206 87 H232" stroke="#27405e" strokeWidth="1.2" />
        <path
          d="M306 87 H320 M320 87 V39 H332 M320 87 V73 H332 M320 87 H332 M320 87 V141 H332"
          stroke="#1b2c42"
          strokeWidth="1.2"
        />
        <path className="flow" d="M206 87 H232" stroke="#a78bfa" strokeWidth="2" />
        <path className="flow slow" d="M320 87 H332" stroke="#3aa8f0" strokeWidth="2" />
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
        <rect x="6" y="46" width="70" height="30" rx="2" fill="#101d2e" stroke="#27405e" />
        <text x="41" y="65" fill="#8ba2bf" textAnchor="middle">INGEST</text>
        <rect x="90" y="46" width="70" height="30" rx="2" fill="#0f2740" stroke="#3aa8f0" />
        <text x="125" y="60" fill="#3aa8f0" textAnchor="middle">TRANSCRIBE</text>
        <text x="125" y="70" fill="#546d8a" textAnchor="middle">speech</text>
        <rect x="174" y="46" width="70" height="30" rx="2" fill="#151d38" stroke="#a78bfa" />
        <text x="209" y="60" fill="#a78bfa" textAnchor="middle">ANALYSE</text>
        <text x="209" y="70" fill="#546d8a" textAnchor="middle">topic+intent</text>
        <rect x="258" y="46" width="70" height="30" rx="2" fill="#101d2e" stroke="#27405e" />
        <text x="293" y="65" fill="#8ba2bf" textAnchor="middle">CATEGORISE</text>
        <rect x="342" y="46" width="70" height="30" rx="2" fill="#101d2e" stroke="#2fd39b" />
        <text x="377" y="65" fill="#2fd39b" textAnchor="middle">STORE</text>

        <rect x="90" y="8" width="70" height="22" rx="2" fill="#0e1725" stroke="#1b2c42" strokeDasharray="3 3" />
        <text x="125" y="22" fill="#546d8a" textAnchor="middle">BENCHMARK</text>

        <rect x="6" y="108" width="406" height="26" rx="2" fill="#0c1522" stroke="#1b2c42" />
        <text x="209" y="125" fill="#546d8a" textAnchor="middle">
          BLOB STORAGE — audio in, artefacts out, every stage idempotent
        </text>
      </g>

      <g fill="none" strokeLinecap="round">
        <path d="M76 61 H90 M160 61 H174 M244 61 H258 M328 61 H342" stroke="#27405e" strokeWidth="1.2" />
        <path d="M125 30 V46" stroke="#1b2c42" strokeWidth="1" strokeDasharray="2 3" />
        <path
          d="M41 76 V108 M125 76 V108 M209 76 V108 M293 76 V108 M377 76 V108"
          stroke="#16232f"
          strokeWidth="1"
        />
        <path className="flow" d="M76 61 H90 M160 61 H174" stroke="#3aa8f0" strokeWidth="2" />
        <path className="flow slow" d="M244 61 H258 M328 61 H342" stroke="#2fd39b" strokeWidth="2" />
      </g>
    </svg>
  );
}
