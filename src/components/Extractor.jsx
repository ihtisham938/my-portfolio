import { useState } from 'react';
import { callAI, rlGet, rlBump, EXTRACT_MAX } from '../lib/ai.js';
import { SAMPLE_DOCS } from '../content.js';

/* The demo is the argument, so the interesting part is not that an LLM can read
   an invoice — it is what sits around the model:
     · every value has to carry verbatim evidence from the document,
     · the response is schema-checked before anything is rendered,
     · a missing field is a valid answer rather than a guess.
   Those three are the difference between a demo and something you would let
   near a finance inbox, so the UI shows all three rather than describing them. */

const SHAPE_ERR = 'The model returned something that is not the agreed shape.';

/* Models like to wrap JSON in a markdown fence however firmly you ask them not
   to. Stripping it here is not trust — validate() still has to pass. */
function parseModelJson(raw) {
  const cleaned = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try {
    return { ok: true, value: JSON.parse(cleaned) };
  } catch {
    return { ok: false, error: 'The model did not return valid JSON.' };
  }
}

function validate(obj) {
  const problems = [];
  if (!obj || typeof obj !== 'object') return [SHAPE_ERR];
  if (!Array.isArray(obj.fields)) problems.push('`fields` is missing or not an array.');
  else {
    obj.fields.forEach((f, i) => {
      if (typeof f?.label !== 'string') problems.push(`Field ${i + 1} has no label.`);
      if (!('value' in (f || {}))) problems.push(`Field ${i + 1} has no value key.`);
      if (typeof f?.confidence !== 'number' || f.confidence < 0 || f.confidence > 1) {
        problems.push(`Field ${i + 1} has no usable confidence.`);
      }
    });
  }
  return problems;
}

/* Collapse whitespace runs to a single space, keeping an index back to the
   original string. Models quote accurately but reformat freely — the column
   padding in a table becomes one space in the quote — so a raw indexOf marks
   correct extractions as unverified. The comparison is normalised; the
   highlight still has to land on the real characters, hence the map. */
function normalise(s) {
  let out = '';
  const map = [];
  let prevWs = false;
  for (let i = 0; i < s.length; i++) {
    const ws = /\s/.test(s[i]);
    if (ws && prevWs) continue;
    out += ws ? ' ' : s[i];
    map.push(i);
    prevWs = ws;
  }
  return { text: out, map };
}

/* A value is only shown as found if its evidence really is in the document.
   This is the check that catches a confident invention. */
function verify(fields, doc) {
  const n = normalise(doc);
  const hay = n.text.toLowerCase();

  return fields.map((f) => {
    const ev = typeof f.evidence === 'string' ? normalise(f.evidence).text.trim() : '';
    const absent = f.value === null || f.value === '' || f.value === undefined;
    if (!ev) return { ...f, absent, grounded: false, span: null };

    const at = hay.indexOf(ev.toLowerCase());
    if (at === -1) return { ...f, absent, grounded: false, span: null };

    // map the normalised match back onto the characters the reader can see
    const start = n.map[at];
    const end = n.map[Math.min(at + ev.length - 1, n.map.length - 1)] + 1;
    return { ...f, absent, grounded: true, span: [start, end] };
  });
}

function Marked({ doc, ranges }) {
  if (!ranges.length) return <>{doc}</>;
  const merged = [];
  [...ranges].sort((a, b) => a[0] - b[0]).forEach(([s, e]) => {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  });

  const out = [];
  let at = 0;
  merged.forEach(([s, e], i) => {
    if (s > at) out.push(doc.slice(at, s));
    out.push(<mark key={i}>{doc.slice(s, e)}</mark>);
    at = e;
  });
  if (at < doc.length) out.push(doc.slice(at));
  return <>{out}</>;
}

export default function Extractor() {
  const [docKey, setDocKey] = useState(SAMPLE_DOCS[0].key);
  const [text, setText] = useState(SAMPLE_DOCS[0].body);
  const [busy, setBusy] = useState(false);
  const [fields, setFields] = useState(null);
  const [meta, setMeta] = useState(null);
  const [problems, setProblems] = useState([]);
  const [error, setError] = useState('');
  const [raw, setRaw] = useState('');
  const [showRaw, setShowRaw] = useState(false);
  const [rl, setRl] = useState(() => rlGet('extract'));

  const remaining = Math.max(0, EXTRACT_MAX - rl.count);
  const depleted = remaining === 0;

  function pick(k) {
    const d = SAMPLE_DOCS.find((s) => s.key === k);
    setDocKey(k);
    setText(d.body);
    setFields(null);
    setMeta(null);
    setProblems([]);
    setError('');
    setRaw('');
  }

  async function run() {
    if (busy || depleted || !text.trim()) return;
    setBusy(true);
    setError('');
    setProblems([]);
    setFields(null);
    setMeta(null);

    try {
      const out = await callAI('extract', [{ role: 'user', content: text }]);
      // counted only once the call succeeded — a network failure is not a run
      setRl(rlBump('extract'));
      setRaw(out);

      const parsed = parseModelJson(out);
      if (!parsed.ok) {
        setProblems([parsed.error]);
        return;
      }
      const found = validate(parsed.value);
      if (found.length) {
        setProblems(found);
        return;
      }
      setFields(verify(parsed.value.fields, text));
      setMeta({ docType: parsed.value.docType, notes: parsed.value.notes });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const ranges = (fields || []).filter((f) => f.span).map((f) => f.span);

  const grounded = (fields || []).filter((f) => f.grounded).length;
  const missing = (fields || []).filter((f) => f.absent).length;
  const unverified = (fields || []).filter((f) => !f.grounded && !f.absent).length;

  return (
    <div className="ext">
      <div className="ext-bar">
        <div className="ext-tabs" role="group" aria-label="Sample documents">
          {SAMPLE_DOCS.map((d) => (
            <button
              key={d.key}
              type="button"
              aria-pressed={docKey === d.key}
              className={`ext-tab${docKey === d.key ? ' on' : ''}`}
              onClick={() => pick(d.key)}
            >
              {d.label}
            </button>
          ))}
        </div>
        <span className="lbl">
          {depleted ? 'hourly limit reached' : `${remaining} of ${EXTRACT_MAX} runs left`}
        </span>
      </div>

      <div className="ext-grid">
        <div className="ext-pane">
          <div className="ext-h">
            <span className="lbl">Document · editable, or paste your own</span>
            {fields && <span className="lbl ok">{ranges.length} spans matched</span>}
          </div>
          {fields ? (
            <pre className="ext-doc"><Marked doc={text} ranges={ranges} /></pre>
          ) : (
            <textarea
              className="ext-doc"
              value={text}
              spellCheck="false"
              onChange={(e) => setText(e.target.value)}
              aria-label="Document text to extract from"
            />
          )}
        </div>

        <div className="ext-pane">
          <div className="ext-h">
            <span className="lbl">Extracted · schema-checked before display</span>
            {meta?.docType && <span className="lbl c1">{meta.docType}</span>}
          </div>

          <div className="ext-out" aria-live="polite">
            {!fields && !problems.length && !error && !busy && (
              <p className="ext-empty">
                Nothing extracted yet. The output pane stays empty until a response
                passes validation — there is no partial render of a malformed reply.
              </p>
            )}

            {busy && <p className="ext-empty">Reading the document…</p>}

            {error && <p className="ext-err">{error}</p>}

            {!!problems.length && (
              <div className="ext-err">
                <b>Rejected before rendering.</b>
                <ul>
                  {problems.map((p) => <li key={p}>{p}</li>)}
                </ul>
                <p>
                  This is the failure path, working. In production the same check
                  routes the document to a human queue instead of writing a guess
                  into the system of record.
                </p>
              </div>
            )}

            {fields && (
              <>
                <div className="ext-sum">
                  <span><b>{fields.length}</b> fields</span>
                  <span className="ok"><b>{grounded}</b> grounded in the text</span>
                  <span><b>{missing}</b> not present</span>
                  <span className="old"><b>{unverified}</b> unverified</span>
                </div>

                <ul className="ext-fields">
                  {fields.map((f, i) => (
                    <li
                      key={`${f.key || f.label}-${i}`}
                      className={f.grounded ? '' : f.absent ? 'absent' : 'ungrounded'}
                    >
                      <div className="k">
                        <span className="n">{f.label}</span>
                        <span
                          className={`cf ${f.confidence >= 0.8 ? 'ok' : f.confidence >= 0.5 ? 'c1' : 'old'}`}
                        >
                          {Math.round(f.confidence * 100)}%
                        </span>
                      </div>
                      <div className="v">
                        {f.absent ? <em>not present in the document</em> : String(f.value)}
                      </div>
                      <div className="ev">
                        {f.grounded
                          ? `“${f.evidence.trim()}”`
                          : f.absent
                            ? 'correctly returned nothing'
                            : 'no match in the document — treat as unverified'}
                      </div>
                    </li>
                  ))}
                </ul>

                {meta?.notes && <p className="ext-note">{meta.notes}</p>}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="ext-actions">
        <button type="button" className="btn" onClick={run} disabled={busy || depleted}>
          {busy ? 'Extracting…' : depleted ? 'Limit reached — email instead' : 'Extract fields'}
        </button>
        {fields && (
          <button type="button" className="btn ghost" onClick={() => pick(docKey)}>
            Reset
          </button>
        )}
        {!!raw && (
          <button type="button" className="btn ghost" onClick={() => setShowRaw((v) => !v)} aria-expanded={showRaw}>
            {showRaw ? 'Hide raw response' : 'Show raw response'}
          </button>
        )}
      </div>

      {showRaw && <pre className="ext-raw">{raw}</pre>}
    </div>
  );
}
