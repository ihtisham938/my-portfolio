/* The three non-extraction hero scenes. Each is one SVG in its own visual
   language — a payment travelling a network, a live order board, a gate on a
   conveyor — driven by the `step` the hero slider advances. Steps only flip
   classes and positions; CSS does the motion. Names and figures are invented. */

const at = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });

const GATEWAYS = [['PayU', 24], ['Ozow', 70], ['PayFlex', 116], ['Turnstay', 162]];
const STATES = ['Initiated', 'Pending', 'Stalled', 'Settled'];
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
        <path key={n} className={`sc-ln ${n === 'PayFlex' && s >= 2 ? flex : ''}`} d={`M325 95 C360 95 355 ${y + 17} 390 ${y + 17}`} />
      ))}
      <path className={`sc-ln dash ${s >= 4 ? 'on' : ''}`} d="M325 188 C360 188 355 133 390 133" />

      <g className="sc-card">
        <rect x="10" y="30" width="150" height="150" rx="14" />
        <text x="24" y="54" className="sm">Harbourview Hotels</text>
        <text x="24" y="69" className="xs">SECURE CHECKOUT</text>
        <text x="24" y="104" className="big">R 4,380.00</text>
        <text x="24" y="121" className="xs">DEPOSIT · HVB-30551</text>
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
        const c = n === 'PayFlex' ? flex : '';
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
      {STATES.map((n, i) => (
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

const ORDER_STATUS = { new: 'new', warn: 'not seen · 10 s', again: 'sent again', ok: '✓ acknowledged' };

export function LiveScene({ step: s }) {
  const a = s >= 5 ? 'ok' : s >= 4 ? 'again' : s >= 3 ? 'warn' : 'new';
  return (
    <svg className="sc" viewBox="0 0 560 340" role="img"
      aria-label="A live order board. An order arrives, a duplicate of it is dropped, the order goes unacknowledged and is sent again, then staff acknowledge it and it moves to done.">
      <rect className="sc-screen" x="1" y="1" width="558" height="338" rx="16" />
      <text x="22" y="32" className="t">Front of house</text>
      <circle className="sc-live" cx="138" cy="28" r="4" />
      <text x="148" y="32" className="xs">LIVE</text>
      <text x="22" y="62" className="xs">NEW</text>
      <text x="300" y="62" className="xs">DONE</text>
      <path className="sc-ln" d="M280 50 V318" />

      <g className={`sc-ord done ${s >= 5 ? 'later' : ''}`} style={at(300, s >= 5 ? 162 : 76)}>
        <rect className="sc-ord-bg" width="240" height="72" rx="8" />
        <text x="14" y="26" className="t">#4470</text>
        <text x="14" y="46" className="xs2">08:05 · 1 cappuccino</text>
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
          <text x="14" y="46" className="xs2">08:15 · 2 flat whites, banana bread</text>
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

const REVIEWS = [
  { stars: '★★★★★', quote: 'Lovely stay, quick check-in' },
  { stars: '★★★★☆', quote: 'Good breakfast, slow lift' },
  { stars: '★★☆☆☆', quote: 'Room wasn’t cleaned on day two' },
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
          <g key={r.stars} className={`sc-rev ${p.gone ? 'gone' : ''}`} style={at(p.x, p.y ?? 74)}>
            <rect className="sc-rev-bg" width="180" height="70" rx="8" />
            <text x="14" y="26" className="stars">{r.stars}</text>
            <text x="14" y="50" className="q">{r.quote}</text>
          </g>
        );
      })}

      <g className={`sc-ticket ${s >= 4 ? 'in' : ''}`}>
        <rect className="sc-ticket-bg" width="320" height="118" rx="8" />
        <text x="16" y="28" className="t">HK-1182</text>
        <text x="304" y="28" textAnchor="end" className="st ok">ticket created</text>
        <text x="16" y="48" className="xs2">Housekeeping · Room 214</text>
        <text x="16" y="68" className="xs2">“Room wasn’t cleaned on day two”</text>
        <g className={`sc-owner ${s >= 5 ? 'in' : ''}`}>
          <circle cx="30" cy="94" r="12" className="sc-av" />
          <text x="30" y="98" textAnchor="middle" className="sc-av-t">TM</text>
          <text x="50" y="98" className="t">Thandi M. · floor 2 lead</text>
          <text x="304" y="98" textAnchor="end" className="st ok">✓ notified</text>
        </g>
      </g>
    </svg>
  );
}
