import { useEffect, useRef, useState } from 'react';
import { callAI, rlGet, rlBump, CHAT_MAX } from '../lib/ai.js';
import { CONTACT } from '../content.js';

const PROMPTS = [
  'What has he shipped to production?',
  'Has he put an LLM into a real system?',
  'Can he take over a legacy .NET codebase?',
  'How does an engagement work?',
];

const PLACEHOLDERS = [
  'Ask about the AI pipeline…',
  "Ask if he's built your thing…",
  "Ask what he's available for…",
  'Ask how he keeps LLMs honest…',
];

/* Where an answer can point. Matched against the reply text, so the chips
   under an answer are links to the evidence rather than decoration. */
const CITES = [
  { re: /speech|transcri|call.?audio|whisper|pipeline|benchmark/i, label: 'Speech pipeline case study', href: '#/case/speech-benchmark' },
  { re: /extract|invoice|document|evidence|verbatim/i, label: 'Live extraction demo', href: '#/lab/extract' },
  { re: /payment|gateway|reconcil/i, label: 'Payments system', href: '#systems' },
  { re: /legacy|migrat|PMS|49/i, label: 'Migration work', href: '#systems' },
  { re: /dashboard|chart|svg|wealth/i, label: 'Dashboard case study', href: '#/case/portfolio-analytics' },
  { re: /availab|contract|hire|email|retainer|slot|whatsapp/i, label: 'Get in touch', href: '#contact' },
];

/* Used only if the live model cannot be reached. Clearly labelled as such in
   the UI, and written from the same facts as the profile the server uses. */
const OFFLINE = [
  [/llm|ai\b|model|speech|audio|call|gpt|gemini|whisper/i,
    'The clearest AI work is a production pipeline that turns call-centre audio into structured data across five independent stages — and before choosing a speech model he built a harness to benchmark candidates on real call audio. There is also a live extraction demo on this site that refuses to show any field it cannot quote verbatim from the source document.'],
  [/ship|production|built|systems|work|portfolio/i,
    'Payments across four gateways behind one interface, a hotel-group integration rebuild replacing a ~49-project legacy solution, a call-audio analytics pipeline, a Chrome extension with live kiosk sync, and real-time order alerting. The "Systems" section shows the architecture of each.'],
  [/legacy|\.net|migrat|rewrite|modern/i,
    'Yes — a current engagement is a ground-up rebuild of a legacy vendor integration, done incrementally in vertical slices so the old system keeps running while the new one takes over. No big-bang cutover.'],
  [/engage|process|how.*work|phase|price|cost|rate/i,
    'Three phases: a week scoping failure modes with a written architecture and fixed price, then vertical-slice builds on a staging environment you can watch, then a handover with diagrams and runbooks. Email for specifics on pricing.'],
  [/availab|hire|contract|slot|free|start/i,
    `Currently taking contract and retainer work — ${CONTACT.availability}. Email ${CONTACT.email} and expect a reply ${CONTACT.response.toLowerCase()}.`],
];
const OFFLINE_DEFAULT =
  `I can't reach the live model right now. Short version: a full-stack .NET and Next.js engineer who builds integrations, automation and production AI features. For anything specific, email ${CONTACT.email}.`;

function offlineAnswer(q) {
  const hit = OFFLINE.find(([re]) => re.test(q));
  return hit ? hit[1] : OFFLINE_DEFAULT;
}

/* Reveals a finished answer word by word. The model call is not streamed, so
   this is presentation only; clicking the text finishes it immediately. */
function Typed({ text, onDone }) {
  const [n, setN] = useState(0);
  const words = useRef(text.split(/(\s+)/));
  const reduce = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (reduce.current) { setN(words.current.length); onDone?.(); return; }
    const id = setInterval(() => {
      setN((v) => {
        if (v >= words.current.length) { clearInterval(id); onDone?.(); return v; }
        return v + 2;
      });
    }, 24);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <span onClick={() => setN(words.current.length)}>
      {words.current.slice(0, n).join('')}
      {n < words.current.length && <i className="x-caret" />}
    </span>
  );
}

export default function AskBar() {
  const [input, setInput] = useState('');
  const [msgs, setMsgs] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(true);
  const [ph, setPh] = useState(0);
  const [focused, setFocused] = useState(false);
  const [rl, setRl] = useState(() => rlGet('chat'));

  const inputRef = useRef(null);
  const logRef = useRef(null);

  const remaining = Math.max(0, CHAT_MAX - rl.count);

  useEffect(() => {
    if (focused || input) return;
    const id = setInterval(() => setPh((v) => (v + 1) % PLACEHOLDERS.length), 3400);
    return () => clearInterval(id);
  }, [focused, input]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('ask')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The nav's "Ask AI" link points at #ask; land with the cursor in the box.
  useEffect(() => {
    const go = () => window.location.hash === '#ask' && setTimeout(() => inputRef.current?.focus(), 350);
    go();
    window.addEventListener('hashchange', go);
    return () => window.removeEventListener('hashchange', go);
  }, []);

  useEffect(() => {
    // keep the latest question in view with its answer under it
    const log = logRef.current;
    const q = log?.querySelectorAll('.x-msg.user');
    if (q?.length) log.scrollTo({ top: q[q.length - 1].offsetTop - 14, behavior: 'smooth' });
  }, [msgs, busy, done]);

  async function ask(question) {
    const q = question.trim();
    if (!q || busy || !done) return;
    if (remaining === 0) {
      setMsgs((m) => [...m, { role: 'user', content: q },
        { role: 'error', content: `Hourly limit reached for this demo. Email ${CONTACT.email} instead.` }]);
      setInput('');
      return;
    }
    const next = [...msgs.filter((m) => m.role !== 'error'), { role: 'user', content: q }];
    setMsgs(next);
    setInput('');
    setBusy(true);
    try {
      const reply = await callAI('chat', next);
      setRl(rlBump('chat'));
      setDone(false);
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch (err) {
      const limited = /limit/i.test(err.message);
      setDone(false);
      setMsgs([...next, limited
        ? { role: 'error', content: err.message }
        : { role: 'assistant', content: offlineAnswer(q), offline: true }]);
    } finally {
      setBusy(false);
    }
  }

  const last = msgs[msgs.length - 1];
  const cites = last?.role === 'assistant' && done
    ? CITES.filter((c) => c.re.test(last.content)).slice(0, 3) : [];

  return (
    <div className="x-ask" id="ask">
      <form className={`x-ask-box${focused ? ' on' : ''}`}
        onSubmit={(e) => { e.preventDefault(); ask(input); }}>
        <span className="x-ask-ico" aria-hidden="true">&gt;_</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={PLACEHOLDERS[ph]}
          aria-label="Ask about Ihtisham's work"
          maxLength={300}
        />
        <kbd className="x-kbd" aria-hidden="true">Ctrl&nbsp;K</kbd>
        <button type="submit" disabled={busy || !done || !input.trim()}>
          {busy ? 'Thinking' : 'Ask'}
        </button>
      </form>

      {msgs.length === 0 && (
        <div className="x-chips" role="group" aria-label="Suggested questions">
          {PROMPTS.map((p) => (
            <button key={p} type="button" className="x-chip" onClick={() => ask(p)}>{p}</button>
          ))}
        </div>
      )}

      {msgs.length > 0 && (
        <div className="x-log" ref={logRef} aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={`x-msg ${m.role}`}>
              {m.role === 'user' && <span className="x-who">You</span>}
              {m.role === 'assistant' && (
                <span className="x-who">{m.offline ? 'Offline notes' : 'Portfolio AI'}</span>
              )}
              {m.role === 'error' && <span className="x-who">Notice</span>}
              <p>
                {m.role === 'assistant' && i === msgs.length - 1
                  ? <Typed text={m.content} onDone={() => setDone(true)} />
                  : m.content}
              </p>
            </div>
          ))}
          {busy && <div className="x-msg assistant"><span className="x-who">Portfolio AI</span>
            <p className="x-dots"><i /><i /><i /></p></div>}
          {last?.offline && done && (
            <p className="x-note">The live model was unreachable, so this came from fixed notes on this page.</p>
          )}
          {cites.length > 0 && (
            <div className="x-cites">
              <span>See it:</span>
              {cites.map((c) => <a key={c.label} href={c.href}>{c.label} &rarr;</a>)}
            </div>
          )}
          {done && !busy && (
            <div className="x-chips tight">
              {PROMPTS.filter((p) => !msgs.some((m) => m.content === p)).slice(0, 3).map((p) => (
                <button key={p} type="button" className="x-chip" onClick={() => ask(p)}>{p}</button>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="x-ask-meta">
        Answers from a fixed profile of real work · key stays server-side ·{' '}
        {remaining === 0 ? 'hourly limit reached' : `${remaining} of ${CHAT_MAX} left this hour`}
      </p>
    </div>
  );
}
