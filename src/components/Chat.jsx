import { useState, useRef, useEffect } from 'react';
import { callAI, rlGet, rlBump, CHAT_MAX } from '../lib/ai.js';

const GREET = {
  role: 'assistant',
  content:
    "Ask me anything about the work — payment integrations, the PMS migration, how an engagement runs. I answer from Ihtisham's actual project history.",
  local: true,
};

export default function Chat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([GREET]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [rl, setRl] = useState(() => rlGet('chat'));

  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  const remaining = Math.max(0, CHAT_MAX - rl.count);
  const depleted = remaining === 0;

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, busy]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy || depleted) return;

    const next = [...msgs, { role: 'user', content: text }];
    setMsgs(next);
    setInput('');
    setBusy(true);
    setRl(rlBump('chat'));

    try {
      const reply = await callAI('chat', next);
      setMsgs([...next, { role: 'assistant', content: reply }]);
    } catch (err) {
      setMsgs([...next, { role: 'error', content: err.message }]);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button className="chat-fab" onClick={() => setOpen(true)}>
        <i />
        Ask about the work
      </button>
    );
  }

  return (
    <div className="chat" role="dialog" aria-label="Ask about the work">
      <div className="chat-h">
        <span className="t">Ask about the work</span>
        <button onClick={() => setOpen(false)} aria-label="Close">
          ✕
        </button>
      </div>

      <div className="chat-b" ref={bodyRef}>
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`msg ${m.role === 'user' ? 'user' : m.role === 'error' ? 'err' : 'bot'}`}
          >
            {m.content}
          </div>
        ))}
        {busy && (
          <div className="msg bot dots">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>

      <div className="chat-meta">
        {depleted ? 'Daily limit reached — email instead' : `${remaining} of ${CHAT_MAX} left today`}
      </div>

      <form className="chat-f" onSubmit={send}>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={depleted ? 'Daily limit reached' : 'How do you handle failed payments?'}
          disabled={busy || depleted}
          aria-label="Your question"
        />
        <button type="submit" disabled={busy || depleted || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
