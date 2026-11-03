import { useEffect, useRef, useState } from 'react';

/* A replay of the check the live demo performs, not a live run — the label on
   the panel says so. Every value must arrive with a verbatim quote, and the
   quote has to be findable in the document. One field is deliberately a guess,
   so the rejection path is visible too. */

const DOC = [
  'NORTHWIND SUPPLIES (PTY) LTD',
  'INVOICE  INV-2026-0417',
  'Issued: 14 August 2026',
  'Bill to: Harbourview Hotels',
  'Total due                R 30,118.50',
  'Payment reference: HV-INV-0417',
  'PO reference: not supplied',
];

const FIELDS = [
  { key: 'invoice_number', value: 'INV-2026-0417', quote: 'INV-2026-0417', line: 1, ok: true },
  { key: 'issued_on', value: '2026-08-14', quote: '14 August 2026', line: 2, ok: true },
  { key: 'total_due', value: 'R 30,118.50', quote: 'R 30,118.50', line: 4, ok: true },
  { key: 'po_number', value: null, quote: null, line: -1, ok: true, absent: true },
  { key: 'supplier_email', value: 'accounts@northwind.example', quote: 'accounts@northwind.example', line: -1, ok: false },
];

const STEP_MS = 1050;

export default function EvidenceDemo() {
  const host = useRef(null);
  const [step, setStep] = useState(-1); // index of the field currently being checked
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const reduce = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function play() {
    if (reduce.current) { setStep(FIELDS.length); setPhase('done'); return; }
    setStep(0); setPhase('running');
  }

  // start once when scrolled into view
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { play(); io.disconnect(); }
    }, { threshold: 0.45 });
    io.observe(host.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    if (step >= FIELDS.length) { setPhase('done'); return; }
    const t = setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [step, phase]);

  const active = step >= 0 && step < FIELDS.length ? FIELDS[step] : null;
  const verified = FIELDS.filter((f, i) => i < step && f.ok && !f.absent).length;
  const rejected = FIELDS.filter((f, i) => i < step && !f.ok).length;

  return (
    <div className="x-ev" ref={host}>
      <div className="x-ev-bar">
        <span><i className="x-dot" /> replay</span>
        <span className="x-ev-tag">illustrative, not a live run</span>
      </div>

      <div className="x-ev-grid">
        <div className="x-ev-pane">
          <p className="x-ev-h">Source document</p>
          <pre className="x-doc" aria-label="Sample invoice text">
            {DOC.map((ln, i) => {
              const f = FIELDS.findIndex((x) => x.line === i);
              const isActive = active && active.line === i;
              const passed = f >= 0 && f < step && FIELDS[f].ok;
              return (
                <span key={i} className={`x-ln${isActive ? ' hot' : ''}${passed ? ' pass' : ''}`}>
                  {ln}{'\n'}
                </span>
              );
            })}
          </pre>
        </div>

        <div className="x-ev-pane">
          <p className="x-ev-h">Model output → checked</p>
          <ul className="x-fields">
            {FIELDS.map((f, i) => {
              const state = i < step ? (f.ok ? (f.absent ? 'absent' : 'pass') : 'fail')
                : i === step ? 'check' : 'wait';
              return (
                <li key={f.key} className={`x-f ${state}`}>
                  <span className="x-f-k">{f.key}</span>
                  <span className="x-f-v">{f.value ?? 'null'}</span>
                  <span className="x-f-s">
                    {state === 'wait' && '·'}
                    {state === 'check' && 'checking quote…'}
                    {state === 'pass' && '✓ quote found'}
                    {state === 'absent' && '✓ absent, correctly'}
                    {state === 'fail' && '✕ quote not in document'}
                  </span>
                  {state === 'fail' && (
                    <span className="x-f-why">Guessed, not read. Rejected instead of shown as fact.</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="x-ev-foot">
        <span className="num"><b className="ok">{verified}</b> verified</span>
        <span className="num"><b className="old">{rejected}</b> rejected</span>
        <span className="x-ev-sp" />
        <button type="button" onClick={play} disabled={phase === 'running'}>↻ Replay</button>
      </div>
    </div>
  );
}
