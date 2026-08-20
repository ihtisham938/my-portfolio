// Vercel serverless function — proxies Gemini so the API key never reaches the browser.
//
// The client sends { mode, messages } and NEVER a system prompt. Modes are an
// allowlist defined here, server-side, so this endpoint can't be repurposed as a
// free general-purpose LLM proxy by anyone who finds it in the network tab.

const MODEL = 'gemini-2.5-flash';

const BIO = `
Ihtisham Ali — independent software engineer (3.5+ yrs), based in Islamabad, Pakistan, working remotely. Most of his production experience comes from systems built for a large South African hotel group.

Domain: hospitality technology — property management system (PMS) integrations, payments, guest-facing apps, and operational tooling.

What he actually builds:
- Payment platform: hosted card-payment pages + finance/admin dashboard. Four payment gateways integrated (PayU, Ozow, PayFlex, Turnstay), virtual-card processing, reconciliation, and background retry/expiry jobs. His largest and most business-critical codebase.
- PMS integration middleware: bridges property-management and CRM systems — guest profiles, companies, revenue, invoicing — across many hotel properties.
- PMS migration (current): leading a ground-up rebuild moving off a legacy vendor's SOAP + file-drop integration onto a modern REST API. New platform is .NET 10, clean architecture, Azure Functions + Service Bus, database-first EF Core, replacing a sprawling ~49-project legacy solution and its Hangfire job model.
- AI call analytics: production pipeline that ingests call-centre audio, transcribes it via Azure Cognitive Services Speech (benchmarked against Whisper in a purpose-built test harness), then runs topic/intent analysis and categorised storage across five Azure Functions.
- Browser extension suite: staff-facing Chrome extension (Manifest V3) for guest document capture, ID scanning, e-signature and real-time kiosk sync over SignalR — currently being rebuilt as a modern TypeScript/React side panel.
- Real-time ops tooling: order-alert system (e-commerce webhooks → Socket.io push with acknowledgement + dedupe), live API health dashboards, guest-review automation (third-party review API → auto-ticketing → Mailgun notifications).

Technical range: .NET / C#, React, Next.js, TypeScript, Node.js, Python, SQL Server & MySQL, Entity Framework, Azure (Functions, Service Bus, Blob Storage, Cognitive Services, DevOps pipelines), SignalR, Socket.io, Hangfire, REST API design, Chrome extensions (MV3), LLM/AI integration.
Working style: owns features end-to-end, code review, agile sprints, cross-functional work with product and QA.

Availability: available for freelance and contract work, taking a limited number of projects at a time. If asked about full-time employment, say he is focused on contract work.
Email: ihtisham938@gmail.com
GitHub: https://github.com/ihtisham938
LinkedIn: https://www.linkedin.com/in/ihtisham-ali-29b1101b5/
`.trim();

const PROMPTS = {
  chat: `You are an AI assistant representing Ihtisham Ali on his portfolio site. Answer questions about his background, skills, projects, and availability using ONLY the profile below. Be helpful, professional, and personable. Keep answers to 2-4 sentences unless real detail is asked for. If you don't know something, say so and suggest emailing ihtisham938@gmail.com. Never invent metrics, employers, or clients that aren't listed here. Do not name the hotel group — refer to it as "a large South African hotel group".

${BIO}`,

  explain: `You are a helpful coding assistant. Explain the code the user provides clearly and concisely for a developer audience: what it does, how it works, and any notable patterns or potential issues. If the input is not code, say so briefly instead of guessing.`,

  stack: `You are an expert software architect. Based on the project idea given, recommend a tech stack (frontend, backend, database, deployment) with 1-2 sentences of reasoning per choice. Be opinionated and practical. Format clearly with short headings. If the input isn't a project idea, ask for one instead of guessing.`,

  review: `You are a senior software engineer doing a thorough code review. Analyse the code for bugs, security issues, performance problems, and style. Return structured feedback under these headings: **Issues Found**, **Improvements**, **Verdict** (Good / Needs Work / Major Issues). Be direct and specific. If the input is not code, say so briefly.`,

  extract: `You extract structured data from documents. Return ONLY a JSON object — no prose, no markdown fence — in exactly this shape:

{"docType":"invoice|booking|receipt|other","fields":[{"key":"snake_case_name","label":"Human label","value":"extracted value or null","confidence":0.0,"evidence":"exact substring copied from the document, or null"}],"notes":"one short sentence, or an empty string"}

Rules, in order of importance:
1. evidence MUST be copied character-for-character from the document. Do not normalise, reformat, or tidy it. If you cannot quote it verbatim, set both value and evidence to null and confidence to 0.
2. Never infer, complete, or calculate a value that is not written in the document. A field that is absent must come back null — that is a correct answer, not a failure.
3. confidence is your own estimate that the value is correct AND complete, between 0 and 1.
4. Return between 4 and 12 fields — whatever the document genuinely supports.
5. Output raw JSON and nothing else.`,

  intro: `Write a short (3-4 sentence) professional introduction email from Ihtisham Ali to the company or project the user describes. Ground it in the profile below — pick the genuinely relevant experience rather than listing everything. Tone: confident, not arrogant. No invented metrics or claims. End with availability for a call, signed off as Ihtisham Ali.

${BIO}`,
};

// ── Rate limiting (per IP, per mode, rolling hour) ──────────────────────────
// In-memory: resets on cold start. Enough to stop casual abuse of the quota;
// swap for Upstash/Redis if this ever needs to hold across instances.
const LIMITS = { chat: 20, explain: 10, stack: 10, review: 10, intro: 5, extract: 8 };

// Extraction returns a field per line with a quote attached, so it needs more
// room than a chat turn. Everything else stays cheap.
const MAX_TOKENS = { extract: 2048 };
const DEFAULT_MAX_TOKENS = 1024;
const hits = new Map();

function rateLimit(ip, mode) {
  const key = `${ip}:${mode}`;
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const rec = hits.get(key);

  if (!rec || now > rec.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: LIMITS[mode] - 1 };
  }
  if (rec.count >= LIMITS[mode]) {
    return { ok: false, remaining: 0, resetAt: rec.resetAt };
  }
  rec.count++;
  return { ok: true, remaining: LIMITS[mode] - rec.count };
}

// Keep the map from growing without bound across a long-lived instance.
function sweep() {
  const now = Date.now();
  for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is not configured.' });
  }

  const { mode, messages } = req.body ?? {};

  const system = PROMPTS[mode];
  if (!system) {
    return res.status(400).json({ error: 'Unknown mode.' });
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'No messages provided.' });
  }
  // Bound the payload — no essays, no unbounded history replay.
  const trimmed = messages.slice(-12).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: String(m.content ?? '').slice(0, 6000) }],
  }));

  if (hits.size > 5000) sweep();
  const ip =
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    'unknown';
  const limit = rateLimit(ip, mode);
  if (!limit.ok) {
    const mins = Math.ceil((limit.resetAt - Date.now()) / 60000);
    return res.status(429).json({
      error: `Rate limit reached for this demo. Try again in ${mins} min, or email ihtisham938@gmail.com.`,
    });
  }

  try {
    const upstream = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: system }] },
          contents: trimmed,
          generationConfig: { maxOutputTokens: MAX_TOKENS[mode] ?? DEFAULT_MAX_TOKENS },
        }),
      }
    );

    if (!upstream.ok) {
      // Don't leak upstream error detail (can echo key/quota internals) to the client.
      console.error('Gemini upstream error', upstream.status, await upstream.text());
      return res.status(502).json({ error: 'The AI service is unavailable right now.' });
    }

    const data = await upstream.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return res.status(502).json({ error: 'No response generated.' });

    return res.status(200).json({ text, remaining: limit.remaining });
  } catch (err) {
    console.error('Gemini proxy failure', err);
    return res.status(502).json({ error: 'The AI service is unavailable right now.' });
  }
}
