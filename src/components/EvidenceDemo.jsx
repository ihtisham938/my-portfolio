import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/* The hero. A paper invoice on one side, what the model pulled out of it on the
   other, and a thread from every value back to the words it came from. One
   field is a guess with nothing to point at, so it is rejected instead of shown
   as fact. A replay of what the live demo checks, not a live run — the panel
   says so. Every name and figure on the invoice is invented. */

const FIELDS = [
  { key: 'invoice_number', value: 'INV-2026-0417', state: 'pass' },
  { key: 'issued_on', value: '2026-08-14', state: 'pass' },
  { key: 'bill_to', value: 'Harbourview Hotels', state: 'pass' },
  { key: 'total_due', value: 'R 30,118.50', state: 'pass' },
  { key: 'po_number', value: 'null', state: 'absent' },
  { key: 'supplier_email', value: 'ar@northwind.example', state: 'fail' },
];
const STATUS = { pass: 'source found', absent: 'absent, correctly', fail: 'no source · rejected' };
const STEP_MS = 1100, HOLD_MS = 4500;

export default function EvidenceDemo() {
  const host = useRef(null);
  const doc = useRef(null);
  const marks = useRef({});
  const rows = useRef([]);
  const [step, setStep] = useState(-1); // field being checked; FIELDS.length = all done
  const [wires, setWires] = useState([]);
  const [visible, setVisible] = useState(false);
  const reduce = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // thread geometry: from the end of each quoted value to its output row
  useLayoutEffect(() => {
    const measure = () => {
      if (!host.current) return;
      const box = host.current.getBoundingClientRect();
      const docR = doc.current.getBoundingClientRect().right - box.left;
      setWires(FIELDS.map((f, i) => {
        const r = rows.current[i].getBoundingClientRect();
        const x2 = r.left - box.left, y2 = r.top + r.height / 2 - box.top;
        const m = marks.current[f.key];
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

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);

  // step through the fields, hold on the result, start again
  useEffect(() => {
    if (reduce.current) { setStep(FIELDS.length); return; }
    if (!visible) return;
    const done = step >= FIELDS.length;
    const t = setTimeout(() => setStep(done ? -1 : step + 1), done ? HOLD_MS : step < 0 ? 600 : STEP_MS);
    return () => clearTimeout(t);
  }, [step, visible]);

  const stateOf = (i) => (i < step ? FIELDS[i].state : i === step ? 'check' : 'wait');
  const mark = (k, text) => (
    <mark ref={(n) => { marks.current[k] = n; }} className={`ev-m ${stateOf(FIELDS.findIndex((f) => f.key === k))}`}>{text}</mark>
  );
  const verified = FIELDS.filter((f, i) => i < step && f.state !== 'fail').length;
  const rejected = FIELDS.filter((f, i) => i < step && f.state === 'fail').length;

  return (
    <div className="ev" ref={host}>
      <article className="ev-doc" ref={doc} aria-label="Sample invoice, invented">
        <header>
          <b>Northwind Supplies (Pty) Ltd</b>
          <span>14 Dock Road, Cape Town</span>
        </header>
        <p className="ev-doc-t">Invoice {mark('invoice_number', 'INV-2026-0417')}</p>
        <dl>
          <div><dt>Issued</dt><dd>{mark('issued_on', '14 August 2026')}</dd></div>
          <div><dt>Bill to</dt><dd>{mark('bill_to', 'Harbourview Hotels')}</dd></div>
        </dl>
        <table>
          <tbody>
            <tr><td>Linen service, August</td><td>R 21,450.00</td></tr>
            <tr><td>Laundry, 312 kg</td><td>R 4,740.00</td></tr>
            <tr><td>VAT 15%</td><td>R 3,928.50</td></tr>
          </tbody>
        </table>
        <p className="ev-doc-total"><span>Total due</span>{mark('total_due', 'R 30,118.50')}</p>
        <p className="ev-doc-foot">{mark('po_number', 'PO reference: not supplied')}</p>
      </article>

      <svg className="ev-wires" aria-hidden="true">
        {wires.map((w, i) => (
          <g key={FIELDS[i].key} className={`ev-w ${FIELDS[i].state} ${stateOf(i)}`}>
            <path d={w.d} pathLength="1" />
            <circle cx={w.x2} cy={w.y2} r="3" />
          </g>
        ))}
      </svg>

      <div className="ev-out">
        <p className="ev-out-h"><span>model output</span><span>checked against source</span></p>
        <ul>
          {FIELDS.map((f, i) => {
            const s = stateOf(i);
            return (
              <li key={f.key} ref={(n) => { rows.current[i] = n; }} className={`ev-f ${s}`}>
                <span className="ev-k">{f.key}</span>
                <span className="ev-v">{f.value}</span>
                <span className="ev-s">{s === 'check' ? 'checking…' : s === 'wait' ? '' : STATUS[s]}</span>
              </li>
            );
          })}
        </ul>
        <p className="ev-out-f">
          <span><b className="ok">{verified}</b> verified</span>
          <span><b className="old">{rejected}</b> rejected</span>
          <em>replay, not live</em>
        </p>
      </div>
    </div>
  );
}
