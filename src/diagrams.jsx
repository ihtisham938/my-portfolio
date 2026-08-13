// Architecture diagrams — hand-authored inline SVG.
//
// Deliberately no mermaid/d3: these are three fixed diagrams, and a rendering
// library would cost ~1MB of bundle to draw what 400 lines of SVG already does,
// with less control over the theme.
//
// Sanitisation rule for everything in this file: shapes and roles only. No client
// name, no product UI, no real endpoints, table names, or schema. Anything drawn
// dashed + tagged "planned" is designed but not yet shipped — never presented as built.

const C = {
  line:    '#44403c',
  box:     '#151412',
  boxEdge: '#292524',
  text:    '#f1f5f9',
  sub:     '#78716c',
  amber:   '#f59e0b',
  red:     '#ef4444',
  green:   '#22c55e',
  blue:    '#3b82f6',
  purple:  '#a855f7',
};

// ── primitives ──────────────────────────────────────────────────────────────
function Box({ x, y, w, h, title, sub, accent = C.amber, planned = false }) {
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx="10"
        fill={C.box}
        stroke={planned ? accent : C.boxEdge}
        strokeWidth={planned ? 1.25 : 1}
        strokeDasharray={planned ? '5 4' : undefined}
        opacity={planned ? 0.75 : 1}
      />
      <rect x={x} y={y} width="3" height={h} rx="1.5" fill={accent} opacity={planned ? 0.55 : 1} />
      <text
        x={x + w / 2} y={sub ? y + h / 2 - 6 : y + h / 2 + 1}
        textAnchor="middle" dominantBaseline="middle"
        fill={C.text} fontSize="12.5" fontWeight="600"
        fontFamily="'Space Grotesk',sans-serif"
      >{title}</text>
      {sub && (
        <text
          x={x + w / 2} y={y + h / 2 + 11}
          textAnchor="middle" dominantBaseline="middle"
          fill={C.sub} fontSize="9.5"
          fontFamily="'JetBrains Mono',monospace"
        >{sub}</text>
      )}
    </g>
  );
}

function Arrow({ from, to, label, dashed = false, color = C.line, curve = 0 }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const d = curve
    ? `M ${x1} ${y1} C ${x1 + curve} ${y1}, ${x2 - curve} ${y2}, ${x2} ${y2}`
    : `M ${x1} ${y1} L ${x2} ${y2}`;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <path
        d={d} fill="none" stroke={color} strokeWidth="1.4"
        strokeDasharray={dashed ? '5 4' : undefined}
        markerEnd="url(#arrowhead)"
      />
      {label && (
        <text
          x={mx} y={my - 6} textAnchor="middle"
          fill={C.sub} fontSize="9" fontFamily="'JetBrains Mono',monospace"
        >{label}</text>
      )}
    </g>
  );
}

function Lane({ x, y, w, h, label, color }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="12"
        fill="none" stroke={color} strokeWidth="1" opacity="0.22" />
      <text x={x + 12} y={y + 17} fill={color} fontSize="9.5" opacity="0.75"
        fontFamily="'JetBrains Mono',monospace" letterSpacing="1.2">{label}</text>
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <marker id="arrowhead" markerWidth="7" markerHeight="7"
        refX="6.2" refY="2.6" orient="auto">
        <path d="M0,0 L0,5.2 L6,2.6 z" fill={C.line} />
      </marker>
    </defs>
  );
}

function Frame({ children, viewBox, minWidth = 760 }) {
  return (
    <div style={{ overflowX: 'auto', width: '100%' }}>
      <svg
        viewBox={viewBox}
        style={{ width: '100%', minWidth, height: 'auto', display: 'block' }}
        role="img"
      >
        <Defs />
        {children}
      </svg>
    </div>
  );
}

function Legend({ items }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 pt-3" style={{ borderTop: '1px solid #242120' }}>
      {items.map(it => (
        <div key={it.label} className="flex items-center gap-2">
          <span style={{
            display: 'inline-block', width: 14, height: 0,
            borderTop: `2px ${it.dashed ? 'dashed' : 'solid'} ${it.color}`,
          }} />
          <span className="f-mono" style={{ fontSize: 9.5, color: '#78716c' }}>{it.label}</span>
        </div>
      ))}
    </div>
  );
}

// ── 1. Payment platform ─────────────────────────────────────────────────────
export function PaymentsDiagram() {
  const gws = ['Gateway A', 'Gateway B', 'Gateway C', 'Gateway D'];
  return (
    <>
      <Frame viewBox="0 0 900 430">
        <title>Payment platform architecture</title>

        <Lane x={560} y={28} w={310} h={244} label="PAYMENT PROVIDERS" color={C.green} />

        <Box x={26}  y={132} w={104} h={56} title="Guest"       sub="browser"        accent={C.blue} />
        <Box x={176} y={132} w={150} h={56} title="Hosted Page" sub="card capture"   accent={C.amber} />
        <Box x={372} y={124} w={158} h={72} title="Payment Orchestrator" sub="one interface, N providers" accent={C.amber} />

        {gws.map((g, i) => (
          <Box key={g} x={596} y={56 + i * 54} w={140} h={42} title={g} accent={C.green} />
        ))}

        <Box x={372} y={236} w={158} h={54} title="Transaction Store" sub="full audit trail" accent={C.blue} />
        <Box x={372} y={330} w={158} h={58} title="Retry / Expiry Jobs" sub="orphaned payments" accent={C.purple} />
        <Box x={166} y={330} w={170} h={58} title="Finance Portal" sub="reconciliation + reporting" accent={C.amber} />

        <Arrow from={[130, 160]} to={[172, 160]} />
        <Arrow from={[326, 160]} to={[368, 160]} />
        {gws.map((g, i) => (
          <Arrow key={g} from={[530, 160]} to={[592, 77 + i * 54]} curve={38} />
        ))}
        <Arrow from={[451, 196]} to={[451, 232]} label="record" />
        <Arrow from={[451, 290]} to={[451, 326]} label="sweep" />
        <Arrow from={[368, 359]} to={[340, 359]} />

        <text x={745} y={296} fill={C.sub} fontSize="9.5" fontFamily="'JetBrains Mono',monospace"
          textAnchor="middle">adding a 5th provider =</text>
        <text x={745} y={310} fill={C.green} fontSize="9.5" fontFamily="'JetBrains Mono',monospace"
          textAnchor="middle">one implementation, no rewrite</text>
      </Frame>
      <Legend items={[{ label: 'Built and in production', color: C.amber }]} />
    </>
  );
}

// ── 2. PMS migration, legacy → target ───────────────────────────────────────
export function MigrationDiagram() {
  return (
    <>
      <Frame viewBox="0 0 900 440" minWidth={820}>
        <title>PMS integration migration — legacy versus target architecture</title>

        <Lane x={20}  y={26} w={392} h={386} label="LEGACY — BEING REPLACED" color={C.red} />
        <Lane x={468} y={26} w={412} h={386} label="TARGET — IN FLIGHT"      color={C.green} />

        {/* legacy */}
        <Box x={48}  y={70}  w={150} h={54} title="Legacy PMS"    sub="SOAP + file drop" accent={C.red} />
        <Box x={48}  y={168} w={150} h={54} title="Polling Jobs"  sub="scheduled pull"   accent={C.red} />
        <Box x={232} y={118} w={158} h={58} title="~49 Projects"  sub="one per concern"  accent={C.red} />
        <Box x={232} y={238} w={158} h={54} title="Shared DB"                            accent={C.red} />
        <Arrow from={[123, 124]} to={[123, 164]} />
        <Arrow from={[198, 195]} to={[228, 160]} />
        <Arrow from={[198, 97]}  to={[228, 132]} />
        <Arrow from={[311, 176]} to={[311, 234]} />
        <text x={216} y={340} textAnchor="middle" fill={C.red} fontSize="10"
          fontFamily="'JetBrains Mono',monospace" opacity="0.8">one slow integration</text>
        <text x={216} y={355} textAnchor="middle" fill={C.red} fontSize="10"
          fontFamily="'JetBrains Mono',monospace" opacity="0.8">blocks the others</text>

        {/* target */}
        <Box x={492} y={70}  w={148} h={54} title="Vendor PMS"   sub="REST API"         accent={C.green} />
        <Box x={492} y={168} w={148} h={54} title="Ingest Funcs" sub="serverless"       accent={C.green} />
        <Box x={686} y={168} w={170} h={54} title="Message Bus"  sub="dedup + ordering" accent={C.amber} />
        <Box x={686} y={262} w={170} h={48} title="Subscriber"   sub="per integration"  accent={C.green} />
        <Box x={686} y={324} w={170} h={48} title="Subscriber"   sub="per integration"  planned accent={C.green} />
        <Box x={492} y={262} w={148} h={48} title="Domain Store"                        accent={C.blue} />

        <Arrow from={[566, 124]} to={[566, 164]} label="pull" />
        <Arrow from={[640, 195]} to={[682, 195]} label="publish" />
        <Arrow from={[771, 222]} to={[771, 258]} />
        <Arrow from={[566, 222]} to={[566, 258]} />
        {/* the bus fans out to N subscribers — not subscriber-to-subscriber */}
        <text x={771} y={319} textAnchor="middle" fill={C.green} fontSize="13"
          opacity="0.5" fontFamily="'JetBrains Mono',monospace">⋮</text>

        <text x={674} y={392} textAnchor="middle" fill={C.green} fontSize="10"
          fontFamily="'JetBrains Mono',monospace" opacity="0.85">failures isolate per subscriber</text>
      </Frame>
      <Legend items={[
        { label: 'Built', color: C.green },
        { label: 'Designed, not yet shipped', color: C.green, dashed: true },
        { label: 'Legacy, being retired', color: C.red },
      ]} />
    </>
  );
}

// ── 3. AI call analytics pipeline ───────────────────────────────────────────
export function AIPipelineDiagram() {
  return (
    <>
      <Frame viewBox="0 0 900 400">
        <title>AI call analytics pipeline architecture</title>

        <Lane x={20} y={44} w={860} h={128} label="STAGED PIPELINE — EACH STAGE SCALES AND FAILS INDEPENDENTLY" color={C.amber} />

        <Box x={40}  y={80}  w={124} h={58} title="Call Audio"    sub="ingest"          accent={C.blue} />
        <Box x={204} y={80}  w={140} h={58} title="Transcribe"    sub="speech-to-text"  accent={C.red} />
        <Box x={384} y={80}  w={140} h={58} title="Analyse"       sub="topic + intent"  accent={C.red} />
        <Box x={564} y={80}  w={140} h={58} title="Categorise"    sub="classify"        accent={C.red} />
        <Box x={744} y={80}  w={124} h={58} title="Insight Store" sub="queryable"       accent={C.blue} />

        <Arrow from={[164, 109]} to={[200, 109]} />
        <Arrow from={[344, 109]} to={[380, 109]} />
        <Arrow from={[524, 109]} to={[560, 109]} />
        <Arrow from={[704, 109]} to={[740, 109]} />

        {/* model selection provenance */}
        <Box x={204} y={252} w={320} h={62} title="Benchmark Harness"
          sub="managed STT vs. open model, on real audio" accent={C.purple} />
        <Arrow from={[364, 248]} to={[300, 142]} dashed color={C.purple} />
        <text x={544} y={286} fill={C.purple} fontSize="10" fontFamily="'JetBrains Mono',monospace"
          opacity="0.9">→ model chosen on measured accuracy,</text>
        <text x={544} y={300} fill={C.purple} fontSize="10" fontFamily="'JetBrains Mono',monospace"
          opacity="0.9">   not vendor claims</text>

        <text x={450} y={360} textAnchor="middle" fill={C.sub} fontSize="10"
          fontFamily="'JetBrains Mono',monospace">
          a failed stage retries in place — no re-transcribing the whole batch
        </text>
      </Frame>
      <Legend items={[
        { label: 'Production pipeline', color: C.amber },
        { label: 'Evaluation work behind the design', color: C.purple, dashed: true },
      ]} />
    </>
  );
}

export const DIAGRAMS = {
  1: { Component: PaymentsDiagram,   caption: 'Gateways sit behind one internal interface, so provider count is a config concern rather than an architectural one.' },
  2: { Component: MigrationDiagram,  caption: 'The rebuild trades scheduled polling and a shared database for event-driven delivery with per-integration isolation.' },
  3: { Component: AIPipelineDiagram, caption: 'Five discrete stages instead of one long job, so a failure costs one step rather than the whole run.' },
};
