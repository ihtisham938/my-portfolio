import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SpeechScene, PaymentScene, LiveScene, SyncScene, LegacyScene, ReviewScene } from './HeroScenes.jsx';

/* The hero: seven kinds of work, one scene each, played in turn. The first is
   an invoice, what a model pulled out of it, and a thread from every value back
   to the words it came from — one field is a guess with nothing to point at,
   so it is rejected instead of shown as fact. The rest live in
   HeroScenes.jsx. All of them are replays, not live runs, and every name and
   figure is invented. */

const ROWS = [
  { key: 'invoice_number', value: 'INV-2026-0417', state: 'pass', status: 'source found' },
  { key: 'issued_on', value: '2026-08-14', state: 'pass', status: 'source found' },
  { key: 'bill_to', value: 'Hotel Calmfornia', state: 'pass', status: 'source found' },
  { key: 'total_due', value: 'R 30,118.50', state: 'pass', status: 'source found' },
  { key: 'po_number', value: 'null', state: 'pass', status: 'absent, correctly' },
  { key: 'supplier_email', value: 'ar@sheetshappen.example', state: 'fail', status: 'no source · rejected' },
];

function InvoiceScene({ step }) {
  const host = useRef(null);
  const doc = useRef(null);
  const marks = useRef({});
  const rowEls = useRef([]);
  const [wires, setWires] = useState([]);

  // thread geometry: from the end of each quoted value to its output row
  useLayoutEffect(() => {
    const measure = () => {
      if (!host.current) return;
      const box = host.current.getBoundingClientRect();
      const docR = doc.current.getBoundingClientRect().right - box.left;
      setWires(ROWS.map((r, i) => {
        const el = rowEls.current[i].getBoundingClientRect();
        const x2 = el.left - box.left, y2 = el.top + el.height / 2 - box.top;
        const m = marks.current[r.key];
        if (!m) return { d: `M${x2} ${y2} H${x2 - (x2 - docR) * 0.55}`, x2, y2 }; // reaches for a source that is not there
        const mr = m.getBoundingClientRect();
        const x1 = mr.right - box.left + 3, y1 = mr.top + mr.height / 2 - box.top;
        const dx = (x2 - docR) / 2;
        return { d: `M${x1} ${y1} H${docR} C${docR + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`, x2, y2 };
      }));
    };
    measure();
    document.fonts?.ready.then(measure); // web fonts change where each quote ends
    const ro = new ResizeObserver(measure);
    ro.observe(host.current);
    return () => ro.disconnect();
  }, []);

  const stateOf = (i) => (i < step ? ROWS[i].state : i === step ? 'check' : 'wait');
  const m = (k, text) => (
    <mark ref={(n) => { marks.current[k] = n; }} className={`ev-m ${stateOf(ROWS.findIndex((r) => r.key === k))}`}>{text}</mark>
  );

  return (
    <div className="ev" ref={host}>
      <article className="ev-doc" ref={doc} aria-label="Sample invoice, invented">
        <header><b>Sheets Happen (Pty) Ltd</b><span>Linen &amp; laundry · 7 Fluffy Pillow Lane, Duvet Bay</span></header>
        <p className="ev-doc-t">Invoice {m('invoice_number', 'INV-2026-0417')}</p>
        <dl>
          <div><dt>Issued</dt><dd>{m('issued_on', '14 August 2026')}</dd></div>
          <div><dt>Bill to</dt><dd>{m('bill_to', 'Hotel Calmfornia')}</dd></div>
        </dl>
        <table>
          <tbody>
            <tr><td>Linen service, August</td><td>R 21,450.00</td></tr>
            <tr><td>Laundry, 312 kg</td><td>R 4,740.00</td></tr>
            <tr><td>VAT 15%</td><td>R 3,928.50</td></tr>
          </tbody>
        </table>
        <p className="ev-doc-total"><span>Total due</span>{m('total_due', 'R 30,118.50')}</p>
        <p className="ev-doc-foot">{m('po_number', 'PO reference: not supplied')}</p>
      </article>

      <svg className="ev-wires" aria-hidden="true">
        {wires.map((w, i) => (
          <g key={ROWS[i].key} className={`ev-w ${ROWS[i].state} ${stateOf(i)}`}>
            <path d={w.d} pathLength="1" />
            <circle cx={w.x2} cy={w.y2} r="3" />
          </g>
        ))}
      </svg>

      <div className="ev-out">
        <p className="ev-out-h"><span>model output</span><span>checked against source</span></p>
        <ul>
          {ROWS.map((r, i) => {
            const s = stateOf(i);
            return (
              <li key={r.key} ref={(n) => { rowEls.current[i] = n; }} className={`ev-f ${s}`}>
                <span className="ev-k">{r.key}</span>
                <span className="ev-v">{r.value}</span>
                <span className="ev-s">{s === 'check' ? 'checking…' : s === 'wait' ? '' : r.status}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const SLIDES = [
  { id: 'ai', label: 'AI extraction', steps: ROWS.length, result: '5 verified · 1 rejected', Scene: InvoiceScene },
  { id: 'speech', label: 'Speech to data', steps: 6, result: '1 call → 1 structured row', Scene: SpeechScene },
  { id: 'payments', label: 'Payments', steps: 6, result: '0 transactions left pending', Scene: PaymentScene },
  { id: 'realtime', label: 'Real-time', steps: 6, result: '0 orders missed · 1 duplicate dropped', Scene: LiveScene },
  { id: 'sync', label: 'Two-way sync', steps: 6, result: '2 systems · 1 truth', Scene: SyncScene },
  { id: 'legacy', label: 'Legacy rebuild', steps: 6, result: '49 projects → 1 · zero downtime', Scene: LegacyScene },
  { id: 'automation', label: 'Automation', steps: 6, result: '3 reviews in · 1 owned ticket out', Scene: ReviewScene },
];
const STEP_MS = 1150, HOLD_MS = 3800;

export default function EvidenceDemo() {
  const host = useRef(null);
  const [slide, setSlide] = useState(0);
  const [step, setStep] = useState(-1); // -1 before the first beat; steps = finished
  const [visible, setVisible] = useState(false);
  const reduce = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const { Scene, steps, result } = SLIDES[slide];
  const done = step >= steps;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);

  // play the scene's beats, hold on the outcome, then move to the next scene
  useEffect(() => {
    if (reduce.current) { setStep(steps); return; }
    if (!visible) return;
    const t = setTimeout(() => {
      if (!done) { setStep(step + 1); return; }
      setSlide((slide + 1) % SLIDES.length);
      setStep(-1);
    }, done ? HOLD_MS : step < 0 ? 700 : STEP_MS);
    return () => clearTimeout(t);
  }, [step, slide, visible, steps, done]);

  const go = (i) => { setSlide(i); setStep(-1); };
  const progress = Math.min(1, Math.max(0, step + 1) / (steps + 1));

  return (
    <div className="ev-wrap" ref={host}>
      <div className="ev-stage" key={slide}><Scene step={step} /></div>
      <p className="ev-cap">
        <span className={done ? 'ev-res' : ''}>{done ? result : 'running…'}</span>
        <em>replay, not live</em>
      </p>
      <div className="ev-nav" role="group" aria-label="Kinds of work">
        {SLIDES.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={i === slide} className={i === slide ? 'on' : ''} onClick={() => go(i)}>
            <span>{String(i + 1).padStart(2, '0')}</span>{s.label}
            <i aria-hidden="true" style={{ transform: `scaleX(${i === slide ? progress : 0})` }} />
          </button>
        ))}
      </div>
    </div>
  );
}
