/* The hero scenes after the invoice. Each is one SVG in its own visual
   language — a call turning into data, a payment travelling a network, a live
   order board, two systems kept in sync, a legacy grid switched off slice by
   slice, a gate on a conveyor — driven by the `step` the hero slider advances.
   Steps only flip classes and positions; CSS does the motion. Every name is a
   pun on a famous one, never the real person; figures are invented. */

const at = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });

/* ── speech to data ──────────────────────────────────────────────────── */

const BARS = Array.from({ length: 56 }, (_, i) => 5 + 21 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.53)));
const LINES = [
  ['CALLER', 'Hi, it’s Elon. I need to move my booking to Mars.', 1],
  ['AGENT', 'To… March?', 2],
  ['CALLER', 'March. And can someone call me back?', 2],
];
const STAGES = [['Ingest', 0], ['Transcribe', 1], ['Analyse', 3], ['Categorise', 4], ['Store', 5]];
const TAGS = [['intent: change_dates', 3], ['callback: yes', 3], ['category: reservations', 4]];

export function SpeechScene({ step: s }) {
  let tx = 20;
  const current = STAGES.reduce((c, [, from], i) => (s >= from ? i : c), -1);
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="A recorded call is transcribed, analysed and categorised in five stages, ending as one structured row.">
      <text x="20" y="26" className="t">Call 0412 · Elon Tusk</text>
      <text x="540" y="26" textAnchor="end" className="xs">3M 41S</text>
      <g className={`sc-wave ${s >= 0 && s < 5 ? 'on' : ''}`}>
        {BARS.map((h, i) => (
          <rect key={i} x={20 + i * 9.3} y={68 - h} width="4" height={h * 2} rx="2" style={{ animationDelay: `${(i % 7) * 0.09}s` }} />
        ))}
      </g>

      <rect className="sc-box" x="20" y="108" width="520" height="100" rx="8" />
      {LINES.map(([who, text, from], i) => (
        <g key={i} className={`sc-line ${s >= from ? 'in' : ''}`}>
          <text x="36" y={134 + i * 26} className="xs">{who}</text>
          <text x="100" y={134 + i * 26} className="say">{text}</text>
        </g>
      ))}

      <path className="sc-ln" d="M68 241 H488" />
      {STAGES.map(([n, from], i) => (
        <g key={n} className={`sc-pill ${s < from ? '' : i === current ? 'on' : 'past'}`}>
          <rect x={20 + i * 105} y="228" width="96" height="26" rx="13" />
          <text x={68 + i * 105} y="245" textAnchor="middle">{n}</text>
        </g>
      ))}

      {TAGS.map(([t, from]) => {
        const w = t.length * 6.3 + 20, x = tx;
        tx += w + 8;
        return (
          <g key={t} className={`sc-tag ${s >= from ? 'in' : ''}`}>
            <rect x={x} y="268" width={w} height="22" rx="4" />
            <text x={x + 10} y="283">{t}</text>
          </g>
        );
      })}

      <g className={`sc-row ${s >= 5 ? 'in' : ''}`}>
        <rect x="20" y="300" width="520" height="30" rx="6" />
        <text x="34" y="319" className="xs">STORED</text>
        <text x="100" y="319" className="t">3m 41s of audio → 1 row</text>
        <text x="526" y="319" textAnchor="end" className="st ok">✓ saved</text>
      </g>
    </svg>
  );
}

/* ── payments ────────────────────────────────────────────────────────── */

const GATEWAYS = [['Cardigan', 24], ['Swipely', 70], ['Coinflip', 116], ['Tapdance', 162]];
const TX_STATES = ['Initiated', 'Pending', 'Stalled', 'Settled'];
const FLEX_STATUS = { on: 'sent', warn: 'timed out', ok: 'paid, late' };

export function PaymentScene({ step: s }) {
  const flex = s >= 4 ? 'ok' : s >= 3 ? 'warn' : s >= 2 ? 'on' : '';
  const state = s >= 5 ? 3 : s >= 3 ? 2 : s >= 1 ? 1 : s >= 0 ? 0 : -1;
  const dot = s >= 2 ? [390, 133] : s >= 1 ? [265, 95] : [160, 95];
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="A card payment is routed to one of four gateways. The gateway times out, a status job asks again, finds it paid, and the transaction settles and reconciles.">
      <path className={`sc-ln ${s >= 1 ? 'on' : ''}`} d="M160 95 H205" />
      {GATEWAYS.map(([n, y]) => (
        <path key={n} className={`sc-ln ${n === 'Coinflip' && s >= 2 ? flex : ''}`} d={`M325 95 C360 95 355 ${y + 17} 390 ${y + 17}`} />
      ))}
      <path className={`sc-ln dash ${s >= 4 ? 'on' : ''}`} d="M325 188 C360 188 355 133 390 133" />

      <g className="sc-card">
        <rect x="10" y="30" width="150" height="150" rx="14" />
        <text x="24" y="54" className="sm">Hotel Calmfornia</text>
        <text x="24" y="69" className="xs">SECURE CHECKOUT</text>
        <text x="24" y="104" className="big">R 4,380.00</text>
        <text x="24" y="121" className="xs">KEANU LEAVES · 1 NIGHT</text>
        <rect x="24" y="140" width="122" height="28" rx="8" className={`sc-btn ${s === 0 ? 'press' : ''}`} />
        <text x="85" y="158" textAnchor="middle" className="btn-t">Pay</text>
      </g>

      <g className={`sc-node ${s >= 1 ? 'on' : ''}`}>
        <rect x="205" y="70" width="120" height="50" rx="6" />
        <text x="265" y="91" textAnchor="middle" className="t">ROUTER</text>
        <text x="265" y="107" textAnchor="middle" className="xs2">1 interface</text>
      </g>
      <g className={`sc-node ${s >= 4 ? 'on' : ''}`}>
        <rect x="205" y="168" width="120" height="40" rx="6" />
        <text x="255" y="192" textAnchor="middle" className="t">STATUS JOB</text>
        <circle className="sc-spin" cx="308" cy="188" r="7" />
      </g>

      {GATEWAYS.map(([n, y]) => {
        const c = n === 'Coinflip' ? flex : '';
        return (
          <g key={n} className={`sc-node gw ${c}`}>
            <rect x="390" y={y} width="160" height="34" rx="6" />
            <text x="404" y={y + 21} className="t">{n}</text>
            {c && <text x="538" y={y + 21} textAnchor="end" className="st">{FLEX_STATUS[c]}</text>}
          </g>
        );
      })}
      {s === 3 && <circle className="sc-timer" cx="472" cy="133" r="9" />}

      <path className="sc-ln" d="M70 264 H490" />
      {TX_STATES.map((n, i) => (
        <g key={n} className={`sc-pill ${i === state ? (i === 2 ? 'warn' : 'on') : i < state ? 'past' : ''}`}>
          <rect x={10 + i * 140} y="250" width="120" height="28" rx="14" />
          <text x={70 + i * 140} y="268" textAnchor="middle">{n}</text>
        </g>
      ))}

      <g className={`sc-row ${s >= 5 ? 'in' : ''}`}>
        <rect x="10" y="296" width="540" height="32" rx="6" />
        <text x="24" y="316" className="xs">LEDGER</text>
        <text x="90" y="316" className="t">HVB-30551 · +R 4,380.00</text>
        <text x="536" y="316" textAnchor="end" className="st ok">✓ reconciled</text>
      </g>

      <circle className={`sc-dot ${s >= 0 ? 'in' : ''} ${flex === 'warn' ? 'warn' : ''}`} r="5" style={at(...dot)} />
    </svg>
  );
}

/* ── real-time ───────────────────────────────────────────────────────── */

const ORDER_STATUS = { new: 'new', warn: 'not seen · 10 s', again: 'sent again', ok: '✓ acknowledged' };

export function LiveScene({ step: s }) {
  const a = s >= 5 ? 'ok' : s >= 4 ? 'again' : s >= 3 ? 'warn' : 'new';
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="A live order board. An order arrives, a duplicate of it is dropped, the order goes unacknowledged and is sent again, then staff acknowledge it and it moves to done.">
      <rect className="sc-screen" x="1" y="1" width="558" height="338" rx="16" />
      <text x="22" y="32" className="t">Café Ihtisham</text>
      <circle className="sc-live" cx="138" cy="28" r="4" />
      <text x="148" y="32" className="xs">LIVE</text>
      <text x="22" y="62" className="xs">NEW</text>
      <text x="300" y="62" className="xs">DONE</text>
      <path className="sc-ln" d="M280 50 V318" />

      <g className={`sc-ord done ${s >= 5 ? 'later' : ''}`} style={at(300, s >= 5 ? 162 : 76)}>
        <rect className="sc-ord-bg" width="240" height="72" rx="8" />
        <text x="14" y="26" className="t">#4470</text>
        <text x="14" y="46" className="xs2">Gordon Hamsay · 1 cappuccino</text>
        <text x="226" y="26" textAnchor="end" className="st">✓ done</text>
      </g>

      <g className={`sc-ord dup ${s === 2 ? 'go' : ''}`} style={at(20, 162)}>
        <g className="inner">
          <rect className="sc-ord-bg" width="240" height="72" rx="8" />
          <text x="14" y="26" className="t">#4471</text>
          <text x="14" y="46" className="xs2">same key ord_4471_7f3a</text>
          <text x="226" y="26" textAnchor="end" className="st">duplicate · dropped</text>
        </g>
      </g>

      <g className={`sc-ord ${a} ${s < 1 ? 'hid' : ''} ${s === 4 ? 'shake' : ''}`} style={at(s >= 5 ? 300 : 20, s >= 1 ? 76 : -90)}>
        <g className="inner">
          <rect className="sc-ord-bg" width="240" height="72" rx="8" />
          <text x="14" y="26" className="t">#4471</text>
          <text x="14" y="46" className="xs2">Taylor Swiftly · 2 flat whites</text>
          <text x="226" y="26" textAnchor="end" className="st">{ORDER_STATUS[a]}</text>
          <rect className="sc-bar" x="14" y="58" width="150" height="3" style={{ transform: `scaleX(${s === 3 ? 0 : 1})` }} />
          <g className="sc-ack">
            <rect x="180" y="50" width="46" height="16" rx="4" />
            <text x="203" y="62" textAnchor="middle">Ack</text>
          </g>
        </g>
      </g>

      <path className={`sc-cursor ${s === 5 ? 'in' : ''}`} d="M0 0 L0 16 L4 12 L7 19 L10 18 L7 11 L12 11 Z" />
    </svg>
  );
}

/* ── two-way sync ────────────────────────────────────────────────────── */

const PHONE = '+27 00 000 0101', PHONE_PMS = '+27 00 000 0199', PHONE_CRM = '+27 00 000 0123'; // 00 is not a real SA prefix

function Record({ x, title, sub, tier, phone, hot, synced }) {
  return (
    <g className={`sc-rec ${synced ? 'ok' : ''}`}>
      <rect className="sc-panel" x={x} y="40" width="190" height="220" rx="10" />
      <text x={x + 14} y="64" className="t">{title}</text>
      <text x={x + 176} y="64" textAnchor="end" className="xs">{sub}</text>
      <text x={x + 14} y="96" className="name">Keanu Leaves</text>
      {[['ROOM', '214', ''], ['TIER', tier, 'tier'], ['PHONE', phone, 'phone']].map(([k, v, f], i) => (
        <g key={k}>
          <text x={x + 14} y={128 + i * 32} className="xs">{k}</text>
          <text x={x + 176} y={128 + i * 32} textAnchor="end" className={`val ${hot[f] || ''}`} key={v}>{v}</text>
        </g>
      ))}
      <text x={x + 14} y="244" className="st ok sc-sync">✓ in sync</text>
    </g>
  );
}

export function SyncScene({ step: s }) {
  const dot = s >= 4 ? [350, 150] : s >= 3 ? [275, 150] : s >= 2 ? [200, 150] : [350, 150];
  const node = s >= 4 ? 'ok' : s >= 3 ? 'warn' : s >= 1 ? 'on' : '';
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="Two systems hold the same guest record. An edit on one side flows to the other. Both edit the phone number at once, the middleware flags a conflict, applies its rule, and both sides end in sync.">
      <path className={`sc-ln ${s >= 2 ? 'on' : ''}`} d="M200 150 H215" />
      <path className={`sc-ln ${s >= 1 ? 'on' : ''}`} d="M335 150 H350" />
      <Record x={10} title="PMS" sub="FRONT DESK" synced={s >= 5}
        tier={s >= 2 ? 'Gold' : 'Silver'} phone={s >= 3 ? PHONE_PMS : PHONE}
        hot={{ tier: s === 2 ? 'flash' : '', phone: s === 3 ? 'flash' : '' }} />
      <Record x={350} title="CRM" sub="SALES" synced={s >= 5}
        tier={s >= 1 ? 'Gold' : 'Silver'} phone={s >= 4 ? PHONE_PMS : s >= 3 ? PHONE_CRM : PHONE}
        hot={{ tier: s === 1 ? 'flash' : '', phone: s === 3 ? 'clash' : s === 4 ? 'flash' : '' }} />

      <g className={`sc-node ${node}`}>
        <rect x="215" y="112" width="120" height="76" rx="6" />
        <text x="275" y="134" textAnchor="middle" className="t">MIDDLEWARE</text>
        <text x="275" y="154" textAnchor="middle" className="st">
          {{ on: 'tier → PMS', warn: 'conflict · phone', ok: 'PMS wins contact' }[node] ?? '1 contract a side'}
        </text>
        <text x="275" y="172" textAnchor="middle" className="xs2">{s >= 3 ? (s >= 4 ? 'rule applied' : 'both edited') : ''}</text>
      </g>

      <g className={`sc-row ${s >= 5 ? 'in' : ''}`}>
        <rect x="10" y="290" width="540" height="32" rx="6" />
        <text x="24" y="310" className="xs">AUDIT</text>
        <text x="90" y="310" className="t">2 changes · 1 conflict, settled by rule</text>
        <text x="536" y="310" textAnchor="end" className="st ok">✓ both agree</text>
      </g>
      <circle className={`sc-dot ${s >= 1 && s < 5 && s !== 3 ? 'in' : ''}`} r="5" style={at(...dot)} />
    </svg>
  );
}

/* ── legacy rebuild ──────────────────────────────────────────────────── */

const SLICES = ['Guests', 'Bookings', 'Billing', 'Reports'];
const OFF = [0, 12, 24, 36, 48, 49];

export function LegacyScene({ step: s }) {
  const off = s < 0 ? 0 : OFF[Math.min(s, 5)];
  const flipped = s >= 5;
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="A legacy system of 49 projects is switched off a section at a time while four new vertical slices take its place. Live traffic never stops, then switches to the new system.">
      <text x="20" y="34" className="xs">LEGACY · {49 - off} PROJECTS</text>
      {Array.from({ length: 49 }, (_, i) => (
        <rect key={i} className={`sc-sq ${i < off ? 'off' : ''}`} x={20 + (i % 7) * 24} y={50 + Math.floor(i / 7) * 24}
          width="18" height="18" rx="3" style={{ transitionDelay: `${(i % 12) * 40}ms` }} />
      ))}

      <text x="265" y="104" textAnchor="middle" className="xs">LIVE TRAFFIC</text>
      <path className={`sc-ln dash ${flipped ? '' : 'old'}`} d="M230 131 H190" />
      <path className={`sc-ln dash ${flipped ? 'on' : ''}`} d="M300 131 H330" />
      <g className={`sc-node ${flipped ? 'on' : 'warn'}`}>
        <rect x="230" y="116" width="70" height="30" rx="15" />
        <text x="265" y="135" textAnchor="middle" className="st">{flipped ? 'new →' : '← old'}</text>
      </g>

      <text x="330" y="34" className="xs">NEW · VERTICAL SLICES</text>
      {SLICES.map((n, i) => (
        <g key={n} className={`sc-slice ${s >= i + 1 ? 'in' : ''}`}>
          <rect className="frame" x={330 + i * 55} y="50" width="46" height="162" rx="4" />
          <rect className="fill" x={330 + i * 55} y="50" width="46" height="162" rx="4" />
          <text x={353 + i * 55} y="230" textAnchor="middle" className="xs2">{n}</text>
        </g>
      ))}

      <g className={`sc-big ${s >= 0 && !flipped ? 'in' : ''}`}>
        <text x="20" y="300" className="t">{off} of 49 switched off</text>
        <text x="20" y="324" className="xs2">one slice at a time, while traffic keeps flowing</text>
      </g>
      <g className={`sc-big ${flipped ? 'in' : ''}`}>
        <text x="20" y="300" className="num">49 → 1</text>
        <text x="20" y="324" className="xs2">projects into one solution, and it never went down</text>
      </g>
    </svg>
  );
}

/* ── automation ──────────────────────────────────────────────────────── */

const REVIEWS = [
  { stars: '★★★★★', who: 'Elon Tusk', quote: 'Bed so good I missed my flight' },
  { stars: '★★★★☆', who: 'Oprah Windfree', quote: 'Great pancakes, moody lift' },
  { stars: '★★☆☆☆', who: 'Keanu Leaves', quote: 'Found a sock that wasn’t mine' },
];

export function ReviewScene({ step: s }) {
  // where each review sits on the belt at this step, and whether it has left
  const place = (i) => {
    if (i < 2) {
      if (s >= i + 1) return { x: 600, gone: true };
      return { x: s >= i ? 30 : -200 };
    }
    if (s >= 4) return { x: 110, y: 200, gone: true };
    return { x: s >= 3 ? 110 : s >= 2 ? 30 : -200 };
  };
  const passed = (s >= 1) + (s >= 2);
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="Guest reviews ride a conveyor to a score gate. Two good reviews pass with no action. A two-star review is stopped, becomes a housekeeping ticket, and is assigned to a named owner who is notified.">
      <text x="300" y="34" textAnchor="middle" className={`xs ${s >= 3 ? 'warn' : ''}`}>
        {s >= 3 ? 'SCORE 2 < 3 · BECOMES WORK' : 'SCORE ≥ 3 PASSES'}
      </text>
      <path className="sc-belt" d="M0 152 H560" />
      <path className={`sc-gate ${s >= 3 ? 'shut' : ''}`} d="M300 46 V164" />
      <text x="548" y="34" textAnchor="end" className="xs">NO ACTION · {passed}</text>
      <rect className="sc-lane" x="100" y="190" width="340" height="138" rx="10" />
      <text x="114" y="182" className="xs">TICKET QUEUE</text>

      {REVIEWS.map((r, i) => {
        const p = place(i);
        return (
          <g key={r.who} className={`sc-rev ${p.gone ? 'gone' : ''}`} style={at(p.x, p.y ?? 74)}>
            <rect className="sc-rev-bg" width="180" height="70" rx="8" />
            <text x="14" y="26" className="stars">{r.stars}</text>
            <text x="166" y="25" textAnchor="end" className="who">{r.who}</text>
            <text x="14" y="50" className="q">{r.quote}</text>
          </g>
        );
      })}

      <g className={`sc-ticket ${s >= 4 ? 'in' : ''}`}>
        <rect className="sc-ticket-bg" width="320" height="118" rx="8" />
        <text x="16" y="28" className="t">HK-1182</text>
        <text x="304" y="28" textAnchor="end" className="st ok">ticket created</text>
        <text x="16" y="48" className="xs2">Housekeeping · Room 214 · Keanu Leaves</text>
        <text x="16" y="68" className="xs2">“Found a sock that wasn’t mine”</text>
        <g className={`sc-owner ${s >= 5 ? 'in' : ''}`}>
          <circle cx="30" cy="94" r="12" className="sc-av" />
          <text x="30" y="98" textAnchor="middle" className="sc-av-t">IA</text>
          <text x="50" y="98" className="t">Ihtisham A. · on call</text>
          <text x="304" y="98" textAnchor="end" className="st ok">✓ notified</text>
        </g>
      </g>
    </svg>
  );
}
