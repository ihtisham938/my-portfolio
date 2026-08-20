// Client side of the Gemini proxy.
//
// No API key here by design — the key lives server-side in api/gemini.js, which
// also owns the system prompts and the enforced rate limit. The counter below is
// a courtesy only: it drives the "N left" badge and avoids pointless round-trips.

// Mirrors the server limit in api/gemini.js (20 per IP, rolling hour). These two
// numbers have to agree — the UI printing a different allowance than the server
// enforces is how you get a visitor cut off mid-question with "9 left".
const HOUR = 3_600_000;
export const CHAT_MAX = 20;
export const EXTRACT_MAX = 8;

export function rlGet(key) {
  const fresh = () => ({ count: 0, resetAt: Date.now() + HOUR });
  try {
    const raw = localStorage.getItem(`rl_${key}`);
    if (!raw) return fresh();
    const d = JSON.parse(raw);
    if (Date.now() > d.resetAt) {
      const f = fresh();
      localStorage.setItem(`rl_${key}`, JSON.stringify(f));
      return f;
    }
    return d;
  } catch {
    return fresh();
  }
}

export function rlBump(key) {
  const d = rlGet(key);
  const next = { count: d.count + 1, resetAt: d.resetAt };
  try {
    localStorage.setItem(`rl_${key}`, JSON.stringify(next));
  } catch {
    /* private mode — the server limit still applies */
  }
  return next;
}

// The client never sends a system prompt. It sends a `mode`, and the server
// picks the prompt from its own allowlist.
export async function callAI(mode, messages) {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode,
      messages: messages
        .filter((m) => !m.local)
        .map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'The AI service is unavailable right now.');
  return data.text;
}
