import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import {
  Github, Linkedin, Mail, Bot, Send, X, ChevronDown, Menu,
  Sparkles, ExternalLink, MapPin,
} from 'lucide-react';
import {
  motion, useScroll, useSpring, useTransform,
  useMotionValue, useVelocity, useAnimationFrame,
} from 'motion/react';
import { DIAGRAMS } from './src/diagrams.jsx';

// ─── CONFIG ─────────────────────────────────────────────────────────────────
// No API key here by design — all model calls go through /api/gemini, which
// holds the key server-side and enforces the real rate limit. See api/gemini.js.

// ─── RATE LIMITING (localStorage, 24-hour rolling window) ───────────────────
// Client-side courtesy counter only — it drives the "N uses left" badge and
// avoids pointless round-trips. The enforced limit lives on the server.
const TOOL_MAX = 10;  // per AI tool
const CHAT_MAX = 10;  // chatbot messages
const CONTACT_MAX = 3;

function _rlGet(key) {
  try {
    const raw = localStorage.getItem(`rl_${key}`);
    if (!raw) return { count:0, resetAt: Date.now()+86400000 };
    const d = JSON.parse(raw);
    if (Date.now() > d.resetAt) {
      const fresh = { count:0, resetAt: Date.now()+86400000 };
      localStorage.setItem(`rl_${key}`, JSON.stringify(fresh));
      return fresh;
    }
    return d;
  } catch { return { count:0, resetAt: Date.now()+86400000 }; }
}
function _rlBump(key) {
  const d = _rlGet(key);
  const u = { count: d.count+1, resetAt: d.resetAt };
  try { localStorage.setItem(`rl_${key}`, JSON.stringify(u)); } catch {}
  return u;
}
function _fmtReset(ts) {
  const ms = ts - Date.now();
  if (ms <= 0) return 'soon';
  const h = Math.floor(ms/3600000), m = Math.floor((ms%3600000)/60000);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

// ─── GLOBAL STYLES ──────────────────────────────────────────────────────────
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,700;1,400&family=Inter:wght@300;400;500;600&display=swap');

@property --ga {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }

body {
  font-family: 'Inter', sans-serif;
  background: #0c0b09;
  color: #f1f5f9;
  overflow-x: hidden;
  cursor: none;
}

.f-space { font-family: 'Space Grotesk', sans-serif; }
.f-mono  { font-family: 'JetBrains Mono', monospace; }

/* ── Custom cursor ── */
.cur-dot {
  width: 8px; height: 8px;
  background: #f59e0b; border-radius: 50%;
  position: fixed; top: 0; left: 0;
  pointer-events: none; z-index: 9999;
  transform: translate(-50%,-50%);
}
.cur-ring {
  width: 32px; height: 32px;
  border: 1.5px solid #f59e0b66; border-radius: 50%;
  position: fixed; top: 0; left: 0;
  pointer-events: none; z-index: 9998;
  transform: translate(-50%,-50%);
  transition: width .25s, height .25s, border-color .25s, background .25s;
}
.cur-ring.h { width: 52px; height: 52px; border-color: #f59e0b; background: #f59e0b0f; }
@media (pointer: coarse) { .cur-dot, .cur-ring { display: none; } body { cursor: auto; } }

/* ── Scroll bar ── */
.spb { position: fixed; top: 0; left: 0; height: 2px; z-index: 9997; background: linear-gradient(90deg,#f59e0b,#fbbf24); transition: width .08s linear; }

/* ── Glass ── */
.glass  { background: rgba(17,24,39,.55); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); border: 1px solid rgba(31,41,55,.8); }
.glass2 { background: rgba(17,24,39,.88); backdrop-filter: blur(28px); -webkit-backdrop-filter: blur(28px); border: 1px solid rgba(245,158,11,.12); }

/* ── Gradient border (spinning conic) ── */
.gb {
  border: 1.5px solid transparent;
  background:
    linear-gradient(#151412,#151412) padding-box,
    conic-gradient(from var(--ga), #f59e0b 0%, #fbbf24 33%, #ef4444 66%, #f59e0b 100%) border-box;
  animation: spin-ga 5s linear infinite;
}
@keyframes spin-ga { to { --ga: 360deg; } }

/* ── Glow helpers ── */
.glow-c  { box-shadow: 0 0 24px #f59e0b44; }
.tglow-c { text-shadow: 0 0 24px #f59e0b66; }

/* ── Nav link underline ── */
.nl { position: relative; }
.nl::after {
  content: ''; position: absolute; bottom: -2px; left: 0;
  width: 100%; height: 1.5px;
  background: #f59e0b;
  transform: scaleX(0); transform-origin: left;
  transition: transform .3s ease;
}
.nl:hover::after, .nl.act::after { transform: scaleX(1); }

/* ── Scroll reveal: fast fade-up ── */
.reveal { opacity:0; transform:translateY(20px); }
.reveal.on { animation:fadeUp .4s ease calc(var(--i,0)*.06s) both; }

/* ── Terminal scanline ── */
.term { position: relative; overflow: hidden; }
.term::after {
  content: '';
  position: absolute; left: 0; right: 0; height: 2px;
  background: linear-gradient(transparent, rgba(245,158,11,.12), transparent);
  animation: scan 5s linear infinite;
  pointer-events: none; z-index: 10;
}

/* ── Keyframes ── */
@keyframes blink    { 0%,49%{opacity:1} 50%,100%{opacity:0} }
@keyframes fiu      { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
@keyframes fi       { from{opacity:0} to{opacity:1} }
@keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
/* hero page-load: entire hero fades in from blur */
@keyframes heroFocus {
  0%   { opacity:0; transform:scale(1.06); filter:blur(28px); }
  65%  { opacity:.9; transform:scale(1.01); filter:blur(3px); }
  100% { opacity:1; transform:scale(1); filter:blur(0); }
}
@keyframes blob1    { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(6%,-10%) scale(1.1)} 66%{transform:translate(-5%,8%) scale(.93)} }
@keyframes blob2    { 0%,100%{transform:translate(0,0) scale(1)} 33%{transform:translate(-7%,6%) scale(.92)} 66%{transform:translate(5%,-8%) scale(1.08)} }
@keyframes bounce   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(9px)} }
@keyframes orbit1   { from{transform:rotateX(72deg) rotateY(0deg)} to{transform:rotateX(72deg) rotateY(360deg)} }
@keyframes orbit2   { from{transform:rotateX(48deg) rotateY(0deg) rotateZ(35deg)} to{transform:rotateX(48deg) rotateY(-360deg) rotateZ(35deg)} }
@keyframes orbit3   { from{transform:rotateX(22deg) rotateY(0deg) rotateZ(-55deg)} to{transform:rotateX(22deg) rotateY(360deg) rotateZ(-55deg)} }
@keyframes pr       { 0%{transform:translate(-50%,-50%) scale(1);opacity:.7} 100%{transform:translate(-50%,-50%) scale(2.2);opacity:0} }
@keyframes dp       { 0%,80%,100%{opacity:.2;transform:scale(.7)} 40%{opacity:1;transform:scale(1)} }
@keyframes scan     { 0%{top:-2px} 100%{top:102%} }
@keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
@keyframes glitch   { 0%,88%,100%{transform:skewX(0);color:inherit} 90%{transform:skewX(-3deg);color:#f59e0b} 93%{transform:skewX(3deg);color:#ef4444} 96%{transform:skewX(0)} }
@keyframes msgIn    { from{opacity:0;transform:translateY(7px)} to{opacity:1;transform:translateY(0)} }
@keyframes slideUp  { from{transform:translateY(20px) scale(.97);opacity:0} to{transform:translateY(0) scale(1);opacity:1} }
@keyframes shimmer  { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
@keyframes spin     { to{transform:rotate(360deg)} }

/* ── Zoom-in: section heading reveal ── */
.zoom-in { opacity:0; transform:translateY(20px); }
.zoom-in.on { animation:fadeUp .4s ease calc(var(--i,0)*.06s) both; }

/* ── Hero content wrapper ── */
.hero-content { will-change:transform,opacity; }
/* Hero page-load animation — everything starts in the blur void */
.hero-enter { animation:heroFocus 2s cubic-bezier(0.16,1,0.3,1) .3s both; }

/* ── Section line grow ── */
.line-grow { transform:scaleX(0); transform-origin:left; transition:transform 1s cubic-bezier(0.16,1,0.3,1); }
.line-grow.on { transform:scaleX(1); }

/* ── Skill pill ── */
.spill { cursor:default; transition:transform .2s, box-shadow .2s, filter .2s; }
.spill:hover { transform:scale(1.1); filter:brightness(1.3) drop-shadow(0 0 8px currentColor); }

/* ── Keyboard focus: the custom cursor hides the pointer, so focus must be loud ── */
:focus-visible {
  outline: 2px solid #f59e0b;
  outline-offset: 3px;
  border-radius: 4px;
}

/* ── Reduced motion: kill the ambient animation, keep the layout ── */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    scroll-behavior: auto !important;
  }
  .reveal, .zoom-in { opacity:1 !important; transform:none !important; }
  .line-grow { transform:scaleX(1) !important; }
  .cur-dot, .cur-ring { display:none !important; }
  body { cursor:auto !important; }
}
`;


// ─── DATA ────────────────────────────────────────────────────────────────────
const NAV = ['About','Skills','Education','Projects','AI Lab','Contact'];

// Client work for a South African hotel group — code is owned by the client, so
// these describe architecture and scope only. No proprietary detail, no client name.
const PROJECTS = [
  {
    id:1, icon:'💳', name:'Payment Platform', featured:true,
    tag:'Payments · Highest-stakes system I own',
    desc:'Hosted card-payment pages for guests plus a finance/admin portal for reconciliation and reporting. Four gateways behind one internal payment abstraction, so adding a fifth is a client implementation rather than a rewrite. Virtual-card processing, transaction audit trail, and background jobs that retry and expire orphaned payments instead of leaving money in limbo.',
    tech:['.NET Core','React','Hangfire','Azure AD','SQL Server'],
    metrics:'4 payment gateways (PayU · Ozow · PayFlex · Turnstay) · VCC processing · Reconciliation + retry/expiry jobs',
    githubUrl:'', liveUrl:'',
  },
  {
    id:2, icon:'🔄', name:'PMS Migration Platform', featured:true,
    tag:'Architecture · Legacy → modern rebuild, in flight',
    desc:'Leading a ground-up rebuild that moves the hotel group off a legacy PMS vendor\'s SOAP + file-drop integration onto a modern REST API. The system it replaces had grown to ~49 projects and a Hangfire job per concern; the new one is a clean-architecture .NET 10 platform where a feature is a vertical slice and an integration is a folder — designed for ~100 integrations without the project sprawl. Event-driven on Azure Service Bus with deterministic message dedup and per-entity ordering, so a slow third party can never sit inside another integration\'s request path.',
    tech:['.NET 10','Azure Functions','Service Bus','EF Core','MediatR'],
    metrics:'Replaces a ~49-project legacy solution · SOAP/polling → REST/event-driven · Multi-tenant, per-property credentials',
    githubUrl:'', liveUrl:'',
  },
  {
    id:3, icon:'🎙️', name:'AI Call Analytics Pipeline', featured:true,
    tag:'Applied AI · Speech → insight, in production',
    desc:'Production pipeline that turns call-centre audio into structured operational insight: ingest, transcribe, analyse for topics and intent, categorise, store. Split across five Azure Functions so each stage scales and fails independently. Before committing, I built a separate test harness to benchmark Azure Cognitive Services Speech against Whisper on real call audio rather than picking a model off a blog post.',
    tech:['Azure Cognitive Services','Azure Functions','Whisper','.NET 8','Blob Storage'],
    metrics:'5-stage function pipeline · Model choice benchmarked, not assumed · Transcription → topic/intent analysis → categorised storage',
    githubUrl:'', liveUrl:'',
  },
  {
    id:4, icon:'🔗', name:'PMS ↔ CRM Middleware', featured:false,
    tag:'Integration · The largest system I\'ve worked in',
    desc:'Middleware bridging property-management and CRM data across the group\'s properties — guest profiles, companies, revenue, invoicing — plus the internal web console staff use to work with it. Long-lived, heavily-iterated codebase; most of my instinct for integration design came from maintaining this one.',
    tech:['.NET','Next.js','Redux','Azure MSAL','SQL Server'],
    metrics:'Multi-property data bridging · Profiles · revenue · invoicing · Internal ops console',
    githubUrl:'', liveUrl:'',
  },
  {
    id:5, icon:'🧩', name:'Staff Chrome Extension', featured:false,
    tag:'Browser platform · V1 shipped, V2 in progress',
    desc:'Manifest V3 extension that front-desk staff run on top of the PMS web UI: guest document capture, ID scanning, e-signature, and live kiosk sync over SignalR so a guest finishing capture at a kiosk updates the staff panel instantly. Currently rebuilding it as a typed React side panel — the V1 grew organically into a jQuery content script plus a separate React app, and the rewrite collapses that into one strict-TypeScript codebase.',
    tech:['Chrome MV3','React','TypeScript','SignalR','WXT'],
    metrics:'Runs on top of a third-party PMS UI · Real-time kiosk ↔ staff sync · V2: full TS rewrite, side-panel architecture',
    githubUrl:'', liveUrl:'',
  },
  {
    id:6, icon:'🔔', name:'Real-Time Order Alerts', featured:false,
    tag:'Real-time · Full stack, three moving parts',
    desc:'End-to-end alerting for online food & beverage orders: a WordPress/WooCommerce webhook plugin feeds an Express + PostgreSQL backend, which pushes to a Next.js dashboard over Socket.io. Acknowledgement and dedupe logic built in — the failure mode that matters here is a missed order, not a duplicated notification.',
    tech:['Node/Express','PostgreSQL','Socket.io','Next.js','WooCommerce'],
    metrics:'Webhook → queue → live push · Ack + dedupe semantics · Three deployables, one flow',
    githubUrl:'', liveUrl:'',
  },
  {
    id:7, icon:'⭐', name:'Guest Review Automation', featured:false,
    tag:'Automation · Closes an ops loop',
    desc:'Pulls guest satisfaction responses from a third-party review platform, auto-generates tickets for low-satisfaction feedback, and notifies the right people by email. Turns a report nobody reads into work that actually lands in someone\'s queue.',
    tech:['.NET','EF Core','Mailgun','REST APIs','Clean Architecture'],
    metrics:'Third-party review API ingest · Auto-ticketing on low scores · Email notification pipeline',
    githubUrl:'', liveUrl:'',
  },
];

const NODES = [
  { id:'frontend', label:'Frontend', color:'#f59e0b', x:.5,  y:.12, skills:['React','Next.js','TypeScript','Tailwind','Chrome MV3'] },
  { id:'backend',  label:'Backend',  color:'#e2e8f0', x:.88, y:.45, skills:['.NET (C#)','Clean Architecture','REST APIs','Node.js','SignalR'] },
  { id:'ai',       label:'AI/ML',    color:'#ef4444', x:.72, y:.9,  skills:['Azure Cognitive Services','Speech-to-Text','LLM Integration','RAG','Prompt Engineering'] },
  { id:'data',     label:'Data',     color:'#3b82f6', x:.28, y:.9,  skills:['SQL Server','MySQL','PostgreSQL','EF Core','Query Optimization'] },
  { id:'cloud',    label:'Cloud',    color:'#22c55e', x:.12, y:.45, skills:['Azure Functions','Service Bus','Blob Storage','Azure DevOps','CI/CD'] },
];

const EDGES = [[0,1],[1,2],[2,3],[3,4],[4,0],[0,2],[0,3],[1,4],[1,3]];

const PILLS = {
  Frontend : { c:'#f59e0b', bg:'#f59e0b1a', items:['React','Next.js','TypeScript','JavaScript','Tailwind CSS','Redux','Chrome MV3','Figma'] },
  Backend  : { c:'#e2e8f0', bg:'#e2e8f01a', items:['.NET (C#)','.NET Core','Clean Architecture','REST APIs','MediatR','Node.js','Express','LINQ'] },
  'Integration & Real-Time' : { c:'#a855f7', bg:'#a855f71a', items:['Payment Gateways','Azure Service Bus','SignalR','Socket.io','Webhooks','SOAP / XML','Hangfire','Idempotency'] },
  'AI/ML'  : { c:'#ef4444', bg:'#ef44441a', items:['Azure Cognitive Services','Speech-to-Text','Whisper','LLM Integration','RAG','Prompt Engineering','OCR APIs'] },
  Cloud    : { c:'#22c55e', bg:'#22c55e1a', items:['Azure Functions','Blob Storage','App Service','Azure DevOps','CI/CD','Docker','Application Insights'] },
  Data     : { c:'#3b82f6', bg:'#3b82f61a', items:['SQL Server','MySQL','PostgreSQL','Entity Framework','Query Optimization'] },
  'Quality & Process' : { c:'#f59e0b', bg:'#f59e0b1a', items:['xUnit','Jest','Code Review','Agile / Scrum','Git Flow','Postman','Swagger'] },
};

const CORE_SKILLS = new Set(['React','Next.js','TypeScript','.NET (C#)','.NET Core','Azure Functions','Payment Gateways','SQL Server']);

// ─── API HELPER ──────────────────────────────────────────────────────────────
// System prompts live on the server (api/gemini.js) and are selected by `mode`,
// so this endpoint can't be used as a free general-purpose LLM proxy.
async function callAI(mode, messages) {
  const res = await fetch('/api/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      mode,
      messages: messages
        .filter(m => !m.local)
        .map(m => ({ role: m.role, content: m.content })),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'The AI service is unavailable right now.');
  return data.text;
}

// ─── TILT CARD ───────────────────────────────────────────────────────────────
function TiltCard({ children, className = '', style = {} }) {
  const ref  = useRef(null);
  const gref = useRef(null);

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r  = el.getBoundingClientRect();
    const x  = e.clientX - r.left, y = e.clientY - r.top;
    const cx = r.width / 2,        cy = r.height / 2;
    el.style.transform = `perspective(900px) rotateX(${-((y-cy)/cy)*7}deg) rotateY(${((x-cx)/cx)*7}deg) scale(1.025)`;
    if (gref.current) {
      gref.current.style.opacity  = '1';
      gref.current.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(245,158,11,.11) 0%, transparent 68%)`;
    }
  };

  const onLeave = () => {
    if (ref.current)  ref.current.style.transform  = 'perspective(900px) rotateX(0) rotateY(0) scale(1)';
    if (gref.current) gref.current.style.opacity   = '0';
  };

  return (
    <div
      ref={ref} className={className}
      style={{ ...style, transition:'transform .4s cubic-bezier(.23,1,.32,1)', position:'relative', overflow:'hidden' }}
      onMouseMove={onMove} onMouseLeave={onLeave}
    >
      <div ref={gref} style={{ position:'absolute', inset:0, opacity:0, transition:'opacity .3s', pointerEvents:'none', zIndex:10, borderRadius:'inherit' }} />
      {children}
    </div>
  );
}

// ─── MAGNETIC BUTTON ─────────────────────────────────────────────────────────
function MagBtn({ children, onClick, className='', style={}, disabled=false }) {
  const ref = useRef(null);
  const onMove  = (e) => {
    if (disabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top  - r.height/2;
    ref.current.style.transform = `translate(${x*.14}px,${y*.14}px)`;
  };
  const onLeave = () => { if (ref.current) ref.current.style.transform = 'translate(0,0)'; };
  return (
    <button
      ref={ref} onClick={disabled ? undefined : onClick} disabled={disabled}
      className={className} style={{ ...style, transition:'transform .4s cubic-bezier(.34,1.56,.64,1)' }}
      onMouseMove={onMove} onMouseLeave={onLeave}
    >{children}</button>
  );
}

// ─── PARTICLE CANVAS ─────────────────────────────────────────────────────────
function ParticleCanvas() {
  const cvs  = useRef(null);
  const mPos = useRef({ x:-9999, y:-9999 });
  const raf  = useRef(null);

  useEffect(() => {
    const el  = cvs.current; if (!el) return;
    const ctx = el.getContext('2d');
    let pts   = [];

    const init = () => {
      el.width  = el.offsetWidth;
      el.height = el.offsetHeight;
      pts = Array.from({ length:60 }, () => ({
        x: Math.random()*el.width,  y: Math.random()*el.height,
        vx:(Math.random()-.5)*.35,  vy:(Math.random()-.5)*.35,
        s: Math.random()*1.5+.8,
      }));
    };

    const draw = () => {
      ctx.clearRect(0,0,el.width,el.height);
      const { x:mx, y:my } = mPos.current;
      pts.forEach((p,i) => {
        const dx=p.x-mx, dy=p.y-my, d=Math.hypot(dx,dy);
        if (d < 110) { p.vx += dx/d*.45; p.vy += dy/d*.45; }
        p.vx *= .982; p.vy *= .982;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = el.width;  if (p.x > el.width)  p.x = 0;
        if (p.y < 0) p.y = el.height; if (p.y > el.height) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x,p.y,p.s,0,Math.PI*2);
        ctx.fillStyle='#f59e0b45'; ctx.fill();
        for (let j=i+1;j<pts.length;j++) {
          const dx2=p.x-pts[j].x, dy2=p.y-pts[j].y, d2=Math.hypot(dx2,dy2);
          if (d2<115) {
            ctx.beginPath(); ctx.strokeStyle=`rgba(245,158,11,${(1-d2/115)*.22})`; ctx.lineWidth=.5;
            ctx.moveTo(p.x,p.y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke();
          }
        }
      });
      raf.current = requestAnimationFrame(draw);
    };

    const onMM = (e) => { const r=el.getBoundingClientRect(); mPos.current={x:e.clientX-r.left,y:e.clientY-r.top}; };
    init(); draw();
    window.addEventListener('resize', init);
    el.addEventListener('mousemove', onMM);
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener('resize',init); el.removeEventListener('mousemove',onMM); };
  }, []);

  return <canvas ref={cvs} style={{ position:'absolute', inset:0, width:'100%', height:'100%' }} />;
}

// ─── NEURAL CANVAS ───────────────────────────────────────────────────────────
function NeuralCanvas({ activeNode, onNodeClick }) {
  const cvs      = useRef(null);
  const raf      = useRef(null);
  const active   = useRef(activeNode);
  const pulses   = useRef([]);
  const cbRef    = useRef(onNodeClick);

  useEffect(() => { active.current = activeNode; }, [activeNode]);
  useEffect(() => { cbRef.current  = onNodeClick; },  [onNodeClick]);

  useEffect(() => {
    const el = cvs.current; if (!el) return;
    const ctx = el.getContext('2d');

    const resize = () => { el.width = el.offsetWidth; el.height = el.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);

    if (!pulses.current.length) {
      pulses.current = EDGES.map(() => ({ t: Math.random(), sp: .003+Math.random()*.003 }));
    }

    const PAD = 0.13;
    const pos = (n) => ({
      x: (PAD + n.x * (1 - 2*PAD)) * el.width,
      y: (PAD + n.y * (1 - 2*PAD)) * el.height,
    });

    const draw = () => {
      ctx.clearRect(0,0,el.width,el.height);
      const cur = active.current;

      // edges
      EDGES.forEach(([a,b]) => {
        const pa=pos(NODES[a]), pb=pos(NODES[b]);
        ctx.beginPath(); ctx.strokeStyle='rgba(255,255,255,.055)'; ctx.lineWidth=1;
        ctx.moveTo(pa.x,pa.y); ctx.lineTo(pb.x,pb.y); ctx.stroke();
      });

      // pulses
      pulses.current.forEach((p,i) => {
        const [a,b] = EDGES[i];
        const pa=pos(NODES[a]), pb=pos(NODES[b]);
        const x=pa.x+(pb.x-pa.x)*p.t, y=pa.y+(pb.y-pa.y)*p.t;
        const g=ctx.createRadialGradient(x,y,0,x,y,8);
        g.addColorStop(0,NODES[a].color); g.addColorStop(1,'transparent');
        ctx.beginPath(); ctx.arc(x,y,3.5,0,Math.PI*2); ctx.fillStyle=g; ctx.fill();
        p.t+=p.sp; if(p.t>1) p.t=0;
      });

      // nodes
      NODES.forEach((n) => {
        const { x,y } = pos(n);
        const isAct = cur === n.id;
        const r = isAct ? 38 : 30;
        // outer glow
        const og=ctx.createRadialGradient(x,y,0,x,y,r+18);
        og.addColorStop(0, n.color+(isAct?'50':'1e')); og.addColorStop(1,'transparent');
        ctx.beginPath(); ctx.arc(x,y,r+18,0,Math.PI*2); ctx.fillStyle=og; ctx.fill();
        // circle
        ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
        ctx.fillStyle=isAct ? n.color : 'rgba(13,21,38,.95)';
        ctx.strokeStyle=n.color; ctx.lineWidth=isAct?2.5:1.5;
        ctx.fill(); ctx.stroke();
        // label — clip to circle so text never bleeds out
        ctx.save();
        ctx.beginPath(); ctx.arc(x,y,r-2,0,Math.PI*2); ctx.clip();
        ctx.fillStyle=isAct?'#000':n.color;
        ctx.font=`${isAct?600:500} ${isAct?11:10}px JetBrains Mono,monospace`;
        ctx.textAlign='center'; ctx.textBaseline='middle';
        ctx.fillText(n.label,x,y);
        ctx.restore();
      });

      raf.current = requestAnimationFrame(draw);
    };

    draw();

    const onClick = (e) => {
      const r=el.getBoundingClientRect(), mx=e.clientX-r.left, my=e.clientY-r.top;
      NODES.forEach((n) => {
        const nx=n.x*el.width, ny=n.y*el.height;
        if (Math.hypot(mx-nx,my-ny)<34) cbRef.current(active.current===n.id ? null : n.id);
      });
    };

    el.addEventListener('click', onClick);
    return () => { cancelAnimationFrame(raf.current); window.removeEventListener('resize',resize); el.removeEventListener('click',onClick); };
  }, []);

  return <canvas ref={cvs} style={{ width:'100%', height:'100%', cursor:'pointer' }} />;
}

// ─── ANIMATED COUNTER ────────────────────────────────────────────────────────
function Counter({ to, suffix='' }) {
  const [val, setVal] = useState(to);  // init to final — never shows "0" on mount
  const el     = useRef(null);
  const rafRef = useRef(null);
  const isF    = !Number.isInteger(to);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();  // fire exactly once
      const start = performance.now(), dur = 1200;
      const ease  = t => 1 - Math.pow(1 - t, 4);
      const tick  = (now) => {
        const t = Math.min((now - start) / dur, 1);
        const v = ease(t) * to;
        // Floor at 1/0.1 so the first frame never renders as "0"
        setVal(t < 1
          ? (isF ? Math.max(0.1, Math.round(v * 10) / 10) : Math.max(1, Math.round(v)))
          : to
        );
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, { threshold: 0.4 });

    if (el.current) obs.observe(el.current);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(rafRef.current);
      setVal(to);  // snap to final if user scrolls away mid-animation
    };
  }, [to, isF]);

  return <span ref={el}>{isF ? val.toFixed(1) : val}{suffix}</span>;
}

// ─── STATS ZOOM SECTION ──────────────────────────────────────────────────────
// Sticky scroll: 4 big numbers zoom in one-by-one as you scroll through the
// 280vh wrapper. This is the "scroll and data shows" cinematic effect.
function StatsZoomSection() {
  const wrapRef  = useRef(null);
  const statsRef = useRef([]);
  const maxP     = useRef([0, 0, 0, 0]); // one-directional: never go back

  useEffect(() => {
    const thresholds = [0.05, 0.22, 0.42, 0.62];
    const onScroll = () => {
      const wrap = wrapRef.current; if (!wrap) return;
      const rect  = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const p     = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : 1;
      statsRef.current.forEach((el, i) => {
        if (!el) return;
        const t     = thresholds[i];
        const local = (p - t) / 0.28;
        // lock in: only advance, never retreat
        maxP.current[i] = Math.max(maxP.current[i], Math.min(Math.max(local, 0), 1));
        const ease  = 1 - Math.pow(1 - maxP.current[i], 4);
        const scale = 0.28 + ease * 0.72;
        const blur  = Math.max((1 - ease) * 12, 0);
        el.style.transform = `scale(${scale})`;
        el.style.opacity   = ease;
        el.style.filter    = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : 'none';
      });
    };
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const STATS = [
    { val:'3.5', unit:'Years', sub:'in production',     color:'#f59e0b' },
    { val:'8+',  unit:'Projects', sub:'shipped live',   color:'#e2e8f0' },
    { val:'10+', unit:'Technologies', sub:'daily stack',color:'#ef4444' },
    { val:'5',   unit:'AI Projects', sub:'built & deployed', color:'#22c55e' },
  ];

  return (
    <div ref={wrapRef} style={{ height:'160vh', position:'relative' }}>
      <div style={{
        position:'sticky', top:0, height:'100vh', overflow:'hidden',
        display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
        background:'#111110',
      }}>
        {/* dot grid bg */}
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(#1f293740 1px,transparent 1px)',backgroundSize:'28px 28px',pointerEvents:'none' }}/>
        {/* subtle gradient spotlight */}
        <div style={{ position:'absolute',top:'30%',left:'50%',transform:'translate(-50%,-50%)',width:600,height:600,borderRadius:'50%',background:'radial-gradient(circle,#f59e0b0d 0%,transparent 70%)',pointerEvents:'none' }}/>

        <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:'72rem', padding:'0 1.5rem' }}>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-8">
            {STATS.map((s,i) => (
              <div
                key={i}
                ref={el => { statsRef.current[i] = el; }}
                className="text-center"
                style={{ opacity:0, transform:'scale(0.25)', willChange:'transform,opacity,filter', transformOrigin:'center' }}
              >
                <div
                  className="f-space font-bold"
                  style={{ fontSize:'clamp(3rem,6.5vw,5.5rem)', color:s.color, textShadow:`0 0 50px ${s.color}55`, lineHeight:1, letterSpacing:'-.02em' }}
                >{s.val}</div>
                <div className="f-space font-semibold text-white mt-2" style={{ fontSize:'clamp(.9rem,1.8vw,1.15rem)' }}>{s.unit}</div>
                <div className="f-mono text-[#475569] text-xs mt-1">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


// ─── PROJECTS ZOOM SHOWCASE ──────────────────────────────────────────────────
// Sticky scroll: project cards materialise from the blurry void one-by-one.
// The outer wrapper is 500vh so scroll drives the whole reveal at your pace.
function ProjectsZoomSection({ projects, askAbout, showAll, setShowAll }) {
  const shownCards = showAll ? projects : projects.filter(p => p.featured);
  const [openDiagram, setOpenDiagram] = useState(null);
  const active = openDiagram != null ? DIAGRAMS[openDiagram] : null;
  const activeProject = projects.find(p => p.id === openDiagram);

  return (
    <div style={{ background:'#0c0b09' }}>
      <div style={{ maxWidth:'74rem', margin:'0 auto', padding:'5rem 1.5rem' }}>

        {/* heading */}
        <div className="reveal mb-12">
          <h2 className="f-space font-bold text-white mb-3" style={{ fontSize:'clamp(2rem,4.5vw,3rem)' }}>Things I've Built</h2>
          <div style={{ height:2, width:220, background:'linear-gradient(90deg,#ef4444,#f59e0b,transparent)', borderRadius:2 }}/>
        </div>

        {/* Cards grid — each card is a .zoom-in so IntersectionObserver triggers blurZoomBig */}
        <div className="grid md:grid-cols-3 gap-5">
          {shownCards.map((proj, i) => (
            <div key={proj.id} className="zoom-in" style={{ '--i': i % 3 }}>
              <SpotlightCard className="glass h-full rounded-2xl" style={{ border:'1px solid #292524', minHeight:260 }}>
              <TiltCard className="h-full p-6 flex flex-col gap-4" style={{ background:'transparent' }}>
                <div className="flex items-center gap-3">
                  <div className="shrink-0 rounded-xl flex items-center justify-center" style={{ width:44,height:44,background:'rgba(245,158,11,0.07)',border:'1px solid rgba(245,158,11,0.12)' }}>
                    <span style={{ fontSize:20, lineHeight:1 }}>{proj.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="f-space font-semibold text-white text-[.95rem] leading-snug">{proj.name}</h3>
                    {proj.tag && <p className="f-mono text-[9.5px] mt-1 leading-snug" style={{ color:'#a16207' }}>{proj.tag}</p>}
                  </div>
                </div>
                <p className="text-[#64748b] text-sm leading-relaxed">{proj.desc}</p>
                {proj.metrics && (
                  <div className="flex items-start gap-1.5 pt-2 pb-1" style={{ borderTop:'1px solid #242120' }}>
                    <span style={{ color:'#ef4444',flexShrink:0,fontSize:10,marginTop:1 }}>📊</span>
                    <p className="text-[10px] f-mono leading-relaxed" style={{ color:'#ef4444' }}>{proj.metrics}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {proj.tech.map((t,ti) => {
                    const techColors = [
                      { bg:'#f59e0b15', c:'#f59e0b', b:'#f59e0b30' },
                      { bg:'#3b82f615', c:'#60a5fa', b:'#3b82f630' },
                      { bg:'#22c55e15', c:'#4ade80', b:'#22c55e30' },
                      { bg:'#ef444415', c:'#f87171', b:'#ef444430' },
                      { bg:'#a855f715', c:'#c084fc', b:'#a855f730' },
                    ];
                    const col = techColors[ti % techColors.length];
                    return (
                      <span key={t} className="px-2 py-0.5 rounded-full text-[10px] f-mono font-medium"
                        style={{ background:col.bg, color:col.c, border:`1px solid ${col.b}` }}>{t}</span>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between pt-3 gap-2 flex-wrap" style={{ borderTop:'1px solid #222020' }}>
                  <div className="flex items-center gap-2">
                    {proj.githubUrl && (
                      <a href={proj.githubUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] f-mono px-2.5 py-1 rounded-lg transition-all duration-200"
                        style={{ background:'#ffffff08', color:'#475569', border:'1px solid #292524' }}
                        onMouseEnter={e=>{ e.currentTarget.style.color='#f1f5f9'; e.currentTarget.style.borderColor='#4b5563'; }}
                        onMouseLeave={e=>{ e.currentTarget.style.color='#475569'; e.currentTarget.style.borderColor='#292524'; }}
                      ><Github size={11}/> GitHub</a>
                    )}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] f-mono px-2.5 py-1 rounded-lg transition-all duration-200"
                        style={{ background:'#22c55e08', color:'#4ade80', border:'1px solid #22c55e25' }}
                        onMouseEnter={e=>{ e.currentTarget.style.background='#22c55e18'; }}
                        onMouseLeave={e=>{ e.currentTarget.style.background='#22c55e08'; }}
                      ><ExternalLink size={11}/> Live Demo</a>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {DIAGRAMS[proj.id] && (
                      <button
                        onClick={() => setOpenDiagram(openDiagram === proj.id ? null : proj.id)}
                        className="text-xs f-mono px-3 py-1.5 rounded-lg transition-all duration-200"
                        style={{
                          background: openDiagram === proj.id ? '#e2e8f01a' : '#ffffff08',
                          color: openDiagram === proj.id ? '#f1f5f9' : '#78716c',
                          border: `1px solid ${openDiagram === proj.id ? '#57534e' : '#292524'}`,
                        }}
                        onMouseEnter={e=>{ e.currentTarget.style.color='#f1f5f9'; e.currentTarget.style.borderColor='#57534e'; }}
                        onMouseLeave={e=>{
                          e.currentTarget.style.color = openDiagram === proj.id ? '#f1f5f9' : '#78716c';
                          e.currentTarget.style.borderColor = openDiagram === proj.id ? '#57534e' : '#292524';
                        }}
                      >{openDiagram === proj.id ? 'Hide ↑' : 'Architecture ↓'}</button>
                    )}
                    <button
                      onClick={() => askAbout(proj.name)}
                      className="text-xs f-mono px-3 py-1.5 rounded-lg transition-all duration-200"
                      style={{ background:'#f59e0b12',color:'#f59e0b',border:'1px solid #f59e0b2e' }}
                      onMouseEnter={e=>{ e.target.style.background='#f59e0b22'; e.target.style.boxShadow='0 0 18px #f59e0b2e'; }}
                      onMouseLeave={e=>{ e.target.style.background='#f59e0b12'; e.target.style.boxShadow='none'; }}
                    >Ask AI →</button>
                  </div>
                </div>
              </TiltCard>
              </SpotlightCard>
            </div>
          ))}
        </div>

        {/* Architecture panel — expands under the grid for the selected project */}
        {active && (
          <div
            className="glass rounded-2xl p-6 mt-6"
            style={{ border:'1px solid #292524', animation:'fiu .3s ease' }}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h3 className="f-space font-semibold text-white text-[.95rem]">
                  {activeProject?.name} — architecture
                </h3>
                <p className="text-[#57534e] text-xs mt-1 max-w-2xl leading-relaxed">{active.caption}</p>
              </div>
              <button
                onClick={() => setOpenDiagram(null)}
                className="shrink-0 text-[#57534e] transition-colors duration-200"
                aria-label="Close diagram"
                onMouseEnter={e=>e.currentTarget.style.color='#f1f5f9'}
                onMouseLeave={e=>e.currentTarget.style.color='#57534e'}
              ><X size={16}/></button>
            </div>
            <active.Component/>
            <p className="f-mono text-[9.5px] text-[#44403c] mt-4 leading-relaxed">
              Shapes and roles only — client systems, interfaces and data are not represented.
            </p>
          </div>
        )}

        {/* Show-more */}
        {!showAll && (
            <div className="reveal text-center mt-8" style={{ '--i':0 }}>
              <button
                onClick={() => setShowAll(true)}
                className="px-6 py-2.5 rounded-xl f-mono text-sm transition-all duration-300"
                style={{ border:'1px solid #292524',color:'#475569' }}
                onMouseEnter={e=>{ e.target.style.borderColor='#f59e0b'; e.target.style.color='#f59e0b'; }}
                onMouseLeave={e=>{ e.target.style.borderColor='#292524'; e.target.style.color='#475569'; }}
              >Show {projects.length - projects.filter(p => p.featured).length} more projects ↓</button>
            </div>
          )}
      </div>
    </div>
  );
}

// ─── SCRAMBLE TEXT ───────────────────────────────────────────────────────────
const CHARS = '!@#$%^&*<>/\\|?~=-+';
function Scramble({ text, active }) {
  const [d, setD] = useState(text);
  const ti = useRef(null);
  const fr = useRef(0);

  const run = () => {
    fr.current = 0; clearInterval(ti.current);
    ti.current = setInterval(() => {
      fr.current++;
      if (fr.current > 9) { setD(text); clearInterval(ti.current); return; }
      const p = fr.current / 9;
      setD(text.split('').map((c,i)=>
        i<Math.floor(p*text.length)||c===' ' ? c : CHARS[Math.floor(Math.random()*CHARS.length)]
      ).join(''));
    }, 38);
  };

  useEffect(() => () => clearInterval(ti.current), []);

  return (
    <span
      className={`nl f-mono text-sm transition-colors duration-200 ${active?'act text-[#f59e0b]':'text-[#94a3b8]'}`}
      onMouseEnter={run}
    >{d}</span>
  );
}

// ─── USAGE BADGE ─────────────────────────────────────────────────────────────
function UsageBadge({ rlKey, max }) {
  const [data, setData] = useState(() => _rlGet(rlKey));
  const [timer, setTimer] = useState('');
  const remaining = Math.max(0, max - data.count);
  const depleted  = remaining === 0;

  useEffect(() => {
    if (!depleted) return;
    const tick = () => {
      const fresh = _rlGet(rlKey);
      setData(fresh);
      setTimer(_fmtReset(fresh.resetAt));
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [depleted, rlKey]);

  const dot = depleted ? '#ef4444' : remaining <= 2 ? '#ef4444' : '#22c55e';
  return (
    <div className="flex items-center gap-1.5">
      <div style={{ width:5, height:5, borderRadius:'50%', background:dot, boxShadow:`0 0 5px ${dot}` }}/>
      <span className="f-mono" style={{ fontSize:10, color:'#475569' }}>
        {depleted
          ? `Limit reached · resets in ${timer}`
          : `${remaining}/${max} uses left today`
        }
      </span>
    </div>
  );
}

// ─── AI TOOL CARD ────────────────────────────────────────────────────────────
function AICard({ icon, title, desc, multi=true, ph, btn, mode, limitKey }) {
  const [inp, setInp] = useState('');
  const [out, setOut] = useState('');
  const [load, setLoad] = useState(false);
  const [err, setErr]   = useState('');
  const [rlData, setRlData] = useState(() => _rlGet(limitKey));
  const remaining = Math.max(0, TOOL_MAX - rlData.count);
  const depleted  = remaining === 0;

  const run = async () => {
    if (!inp.trim() || depleted) return;
    const fresh = _rlGet(limitKey);
    if (fresh.count >= TOOL_MAX) { setRlData(fresh); return; }
    setLoad(true); setErr(''); setOut('');
    try {
      setOut(await callAI(mode, [{ role:'user', content:inp }]));
      setRlData(_rlBump(limitKey));
    } catch(e) {
      setErr(e.message || 'Something went wrong — please try again.');
    } finally { setLoad(false); }
  };

  const TA = multi ? 'textarea' : 'input';
  const taProps = multi ? { rows:5 } : {};

  return (
    <TiltCard className="gb rounded-2xl p-6 flex flex-col gap-4 h-full" style={{ background:'#151412' }}>
      {/* header */}
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">{icon}</span>
        <div>
          <h3 className="f-space font-semibold text-white text-[1.05rem]">{title}</h3>
          <p className="text-[#64748b] text-xs mt-0.5">{desc}</p>
        </div>
      </div>

      {/* input */}
      <TA
        {...taProps}
        className={`w-full rounded-xl p-3 text-sm f-mono text-[#f1f5f9] outline-none resize-none${multi?' h-28':''}`}
        style={{ background:'#111111', border:'1px solid #1f2937', transition:'border-color .2s' }}
        placeholder={ph} value={inp}
        onChange={e=>setInp(e.target.value)}
        onFocus={e=>e.target.style.borderColor='#f59e0b'}
        onBlur={e=>e.target.style.borderColor='#1f2937'}
        onKeyDown={!multi ? e=>e.key==='Enter'&&run() : undefined}
      />

      {/* button */}
      {depleted ? (
        <div className="w-full rounded-xl text-center text-xs f-mono overflow-hidden" style={{ background:'#1a0a0a', border:'1px solid #3f1515' }}>
          <div className="px-3 py-2" style={{ color:'#ef4444' }}>Daily limit reached · resets in {_fmtReset(_rlGet(limitKey).resetAt)}</div>
          <a
            href="mailto:ihtisham938@gmail.com?subject=AI Lab Demo Request"
            className="block px-3 py-2 text-center"
            style={{ background:'#111111', color:'#e2e8f0', borderTop:'1px solid #2a1a2a', textDecoration:'none' }}
          >Email me to try more demos →</a>
        </div>
      ) : (
        <MagBtn
          onClick={run} disabled={load||!inp.trim()}
          className="w-full py-2.5 rounded-xl f-space font-semibold text-sm"
          style={{
            background: inp.trim()&&!load ? 'linear-gradient(135deg,#f59e0b,#d97706)' : '#292524',
            color: inp.trim()&&!load ? '#0c0b09' : '#475569',
            cursor: !inp.trim()||load ? 'not-allowed':'pointer',
          }}
        >
          {load
            ? <span className="flex items-center justify-center gap-1.5">
                {[0,.2,.4].map((d,i)=>(
                  <span key={i} style={{ display:'inline-block',width:6,height:6,borderRadius:'50%',background:'#475569',animation:`dp 1.4s ease ${d}s infinite` }}/>
                ))}
              </span>
            : btn
          }
        </MagBtn>
      )}

      {err && <p className="text-[#ef4444] text-xs">{err}</p>}

      {out && (
        <div
          className="rounded-xl p-4 text-xs f-mono text-[#e7e5e4] overflow-y-auto leading-relaxed"
          style={{
            background:'#0a0908', border:'1px solid #292524',
            boxShadow:'inset 0 0 28px #f59e0b09',
            maxHeight:200, whiteSpace:'pre-wrap',
            animation:'fi .4s ease',
          }}
        >{out}</div>
      )}

      <div className="flex items-center justify-between mt-auto pt-1" style={{ borderTop:'1px solid #222020' }}>
        <div className="flex items-center gap-1.5">
          <div style={{ width:5,height:5,borderRadius:'50%',background:'#f59e0b',boxShadow:'0 0 5px #f59e0b' }}/>
          <span className="text-[10px] text-[#374151] f-mono">Powered by Gemini</span>
        </div>
        <UsageBadge rlKey={limitKey} max={TOOL_MAX}/>
      </div>
    </TiltCard>
  );
}

// ─── CHATBOT ─────────────────────────────────────────────────────────────────
function Chatbot({ open, onClose, preload, onConsumed }) {
  const CHIPS = ["What's your tech stack?","Are you available for hire?","Tell me about your projects","What AI tools do you use?"];
  const GREET = { role:'assistant', content:"Hi! 👋 I'm Ihtisham's AI. Ask me anything — skills, projects, availability, or stack recommendations.", local:true };

  const [msgs, setMsgs]     = useState([GREET]);
  const [inp, setInp]       = useState('');
  const [load, setLoad]     = useState(false);
  const [chatRl, setChatRl] = useState(() => _rlGet('chatbot'));
  const endRef              = useRef(null);
  const chatRemaining       = Math.max(0, CHAT_MAX - chatRl.count);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [msgs, load]);

  useEffect(() => {
    if (preload && open) { send(preload); onConsumed(); }
  }, [preload, open]);

  const send = async (txt) => {
    const msg = (txt || inp).trim();
    if (!msg || load) return;
    const fresh = _rlGet('chatbot');
    if (fresh.count >= CHAT_MAX) {
      setChatRl(fresh);
      setMsgs(p=>[...p, { role:'assistant', content:`You've reached the daily message limit (${CHAT_MAX} messages). Resets in ${_fmtReset(fresh.resetAt)}. For urgent queries email ihtisham938@gmail.com directly! 🙏` }]);
      return;
    }
    setInp('');
    const next = [...msgs, { role:'user', content:msg }];
    setMsgs(next);
    setLoad(true);
    try {
      const reply = await callAI('chat', next);
      setMsgs([...next, { role:'assistant', content:reply }]);
      setChatRl(_rlBump('chatbot'));
    } catch (e) {
      setMsgs([...next, { role:'assistant', content: e.message || "Having trouble connecting. Please email ihtisham938@gmail.com directly." }]);
    } finally { setLoad(false); }
  };

  if (!open) return null;

  return (
    <div
      className="glass2 rounded-2xl flex flex-col overflow-hidden"
      style={{
        position:'fixed', bottom:96, right:24,
        width:352, height:510, zIndex:9000,
        animation:'slideUp .35s cubic-bezier(.34,1.56,.64,1)',
        boxShadow:'0 24px 64px #00000066, 0 0 0 1px #f59e0b1a',
      }}
    >
      {/* header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom:'1px solid #242120' }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background:'linear-gradient(135deg,#f59e0b,#fbbf24)' }}>
            <Bot size={15} color="#000"/>
          </div>
          <div>
            <p className="f-space font-semibold text-[.85rem] text-white">Ihtisham's AI</p>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div style={{ width:5,height:5,borderRadius:'50%',background:'#f59e0b',boxShadow:'0 0 5px #f59e0b' }}/>
                <span className="text-[9px] text-[#475569] f-mono">Powered by Gemini</span>
              </div>
              <span className="text-[9px] f-mono" style={{ color: chatRemaining<=2 ? '#ef4444':'#475569' }}>
                · {chatRemaining}/{CHAT_MAX} msgs left
              </span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="text-[#475569] hover:text-white transition-colors"><X size={16}/></button>
      </div>

      {/* messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {msgs.map((m,i)=>(
          <div key={i} className={`flex ${m.role==='user'?'justify-end':'justify-start'}`} style={{ animation:'msgIn .28s ease' }}>
            <div
              className="max-w-[86%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed"
              style={m.role==='user'
                ? { background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#0c0b09', fontWeight:500 }
                : { background:'#0f1e35', color:'#e2e8f0', border:'1px solid #302c28' }
              }
            >{m.content}</div>
          </div>
        ))}

        {load && (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3" style={{ background:'#17140f', border:'1px solid #302c28' }}>
              {[0,.22,.44].map((d,i)=>(
                <span key={i} style={{ display:'inline-block',width:6,height:6,borderRadius:'50%',background:'#f59e0b',margin:'0 2px',animation:`dp 1.4s ease ${d}s infinite` }}/>
              ))}
            </div>
          </div>
        )}

        {msgs.length===1 && (
          <div className="flex flex-wrap gap-2 mt-1">
            {CHIPS.map(c=>(
              <button
                key={c} onClick={()=>send(c)}
                className="text-[11px] rounded-full px-2.5 py-1 transition-all duration-200 f-mono"
                style={{ background:'#111111', border:'1px solid #f59e0b33', color:'#f59e0b' }}
                onMouseEnter={e=>e.target.style.background='#f59e0b12'}
                onMouseLeave={e=>e.target.style.background='#111111'}
              >{c}</button>
            ))}
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {/* input */}
      <div className="p-3" style={{ borderTop:'1px solid #242120' }}>
        <div className="flex gap-2 rounded-xl" style={{ background:'#111111', border:'1px solid #302c28' }}>
          <input
            className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[#f1f5f9] outline-none"
            placeholder="Ask anything…" value={inp}
            onChange={e=>setInp(e.target.value)}
            onKeyDown={e=>e.key==='Enter'&&send()}
          />
          <button
            onClick={()=>send()} disabled={!inp.trim()||load}
            className="px-3 m-1 rounded-lg transition-all duration-200"
            style={{ background:inp.trim()?'#f59e0b':'#292524', color:inp.trim()?'#061510':'#475569' }}
          ><Send size={13}/></button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN PORTFOLIO ──────────────────────────────────────────────────────────
// ─── ORBITAL RINGS (CSS-only 3D) ─────────────────────────────────────────────
function OrbitalRings({ size = 460, className = '', style = {} }) {
  const rings = [
    { s:'100%', border:'1.5px solid rgba(245,158,11,0.28)', shadow:'0 0 20px rgba(245,158,11,0.1)', anim:'orbit1 14s linear infinite',        d:0 },
    { s:'76%',  border:'1px solid rgba(251,191,36,0.22)',   shadow:'0 0 16px rgba(251,191,36,0.08)', anim:'orbit2 21s linear infinite',        d:12 },
    { s:'52%',  border:'1px solid rgba(239,68,68,0.18)',    shadow:'none',                            anim:'orbit3 29s linear infinite reverse', d:24 },
  ];
  return (
    <div className={className} style={{ width:size, height:size, position:'relative', perspective:`${size*2}px`, ...style }}>
      <div style={{ width:'100%', height:'100%', transformStyle:'preserve-3d', position:'relative' }}>
        {rings.map((r,i) => {
          const off = (100 - parseFloat(r.s)) / 2;
          return (
            <div key={i} style={{
              position:'absolute',
              width:r.s, height:r.s,
              top:`${off}%`, left:`${off}%`,
              border:r.border,
              borderRadius:'50%',
              animation:r.anim,
              boxShadow:r.shadow,
            }}/>
          );
        })}
        {/* centre glow dot */}
        <div style={{
          position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)',
          width:10, height:10, borderRadius:'50%',
          background:'#f59e0b',
          boxShadow:'0 0 28px 8px rgba(245,158,11,0.45), 0 0 70px 24px rgba(245,158,11,0.12)',
        }}/>
        {/* faint inner glow sphere */}
        <div style={{
          position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%,-50%)',
          width:'38%', height:'38%',
          borderRadius:'50%',
          background:'radial-gradient(circle at 35% 35%, rgba(245,158,11,0.08), transparent 70%)',
          border:'1px solid rgba(245,158,11,0.06)',
        }}/>
      </div>
    </div>
  );
}

// ─── CLICK SPARK ─────────────────────────────────────────────────────────────
function ClickSpark({ children, sparkColor='#f59e0b', sparkSize=10, sparkRadius=20, sparkCount=8, duration=440 }) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const parent = canvas.parentElement; if (!parent) return;
    const resize = () => {
      const { width, height } = parent.getBoundingClientRect();
      canvas.width = width; canvas.height = height;
    };
    const ro = new ResizeObserver(resize); ro.observe(parent); resize();
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const draw = ts => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparksRef.current = sparksRef.current.filter(s => {
        const t = (ts - s.t0) / duration;
        if (t >= 1) return false;
        const ease = t * (2 - t);
        const dist = ease * sparkRadius;
        const len  = sparkSize * (1 - ease);
        const x1 = s.x + dist * Math.cos(s.a);
        const y1 = s.y + dist * Math.sin(s.a);
        ctx.strokeStyle = sparkColor; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(s.x + (dist + len) * Math.cos(s.a), s.y + (dist + len) * Math.sin(s.a));
        ctx.stroke();
        return true;
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [sparkColor, sparkSize, sparkRadius, sparkCount, duration]);

  const onClick = e => {
    const canvas = canvasRef.current; if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top, now = performance.now();
    for (let i = 0; i < sparkCount; i++)
      sparksRef.current.push({ x, y, a: (2 * Math.PI * i) / sparkCount, t0: now });
  };

  return (
    <div style={{ position:'relative', width:'100%', height:'100%' }} onClick={onClick}>
      <canvas ref={canvasRef} style={{ position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:9999 }}/>
      {children}
    </div>
  );
}

// ─── SCROLL VELOCITY TICKER ───────────────────────────────────────────────────
function ScrollVelocity({ texts = [], velocity = 80, className = '', style = {} }) {
  function VelocityRow({ text, baseVelocity }) {
    const baseX  = useMotionValue(0);
    const { scrollY } = useScroll();
    const sv     = useVelocity(scrollY);
    const smooth = useSpring(sv, { damping:50, stiffness:400 });
    const vf     = useTransform(smooth, [0,1000], [0,5], { clamp:false });
    const copyRef = useRef(null);
    const [w, setW] = useState(0);
    useLayoutEffect(() => {
      if (copyRef.current) setW(copyRef.current.offsetWidth);
    }, []);
    const x = useTransform(baseX, v => {
      if (!w) return '0px';
      const range = w, min = -range;
      return `${(((v - min) % range) + range) % range + min}px`;
    });
    const dir = useRef(1);
    useAnimationFrame((_t, delta) => {
      let mv = dir.current * baseVelocity * (delta / 1000);
      if (vf.get() < 0) dir.current = -1;
      else if (vf.get() > 0) dir.current = 1;
      mv += dir.current * mv * vf.get();
      baseX.set(baseX.get() + mv);
    });
    const copies = Array.from({ length: 8 }, (_, i) => (
      <span key={i} ref={i===0 ? copyRef : null} className={className} style={{ flexShrink:0, ...style }}>
        {text}&nbsp;&nbsp;
      </span>
    ));
    return (
      <div style={{ overflow:'hidden', display:'flex' }}>
        <motion.div style={{ display:'flex', whiteSpace:'nowrap', x }}>{copies}</motion.div>
      </div>
    );
  }
  return (
    <div style={{ userSelect:'none' }}>
      {texts.map((t, i) => <VelocityRow key={i} text={t} baseVelocity={i%2===0 ? velocity : -velocity}/>)}
    </div>
  );
}

// ─── SPOTLIGHT CARD ───────────────────────────────────────────────────────────
function SpotlightCard({ children, className='', style={}, spotColor='rgba(245,158,11,0.11)' }) {
  const ref = useRef(null);
  const handleMM = useCallback(e => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, []);
  return (
    <div ref={ref} className={className} style={{ ...style, position:'relative', '--spot':spotColor }} onMouseMove={handleMM}>
      <div style={{ position:'absolute',inset:0,borderRadius:'inherit',pointerEvents:'none',zIndex:1,
        background:`radial-gradient(280px circle at var(--mx,50%) var(--my,50%), var(--spot), transparent 70%)` }}/>
      <div style={{ position:'relative', zIndex:2, height:'100%' }}>{children}</div>
    </div>
  );
}

export default function Portfolio() {
  // nav
  const [navOpen, setNavOpen]         = useState(false);
  const [activeS, setActiveS]         = useState('hero');
  const [scrollPct, setScrollPct]     = useState(0);
  // terminal
  const [lines, setLines]             = useState([]);
  const [tDone, setTDone]             = useState(false);
  // skills
  const [skillNode, setSkillNode]     = useState(null);
  // projects
  const [showAll, setShowAll]         = useState(false);
  // chatbot
  const [chatOpen, setChatOpen]       = useState(false);
  const [preload, setPreload]         = useState('');
  // contact AI
  const [cTool, setCTool]             = useState({ inp:'', out:'', load:false, err:'' });
  // contact form
  const [cForm, setCForm]             = useState({ name:'', email:'', message:'', sent:false });

  // refs
  const dotRef  = useRef(null);
  const ringRef = useRef(null);
  const rPos    = useRef({ x:0, y:0 });
  const cPos    = useRef({ x:0, y:0 });
  const rafCur  = useRef(null);

  const heroContentRef = useRef(null);
  const blob1Ref       = useRef(null);
  const blob2Ref       = useRef(null);

  const heroRef      = useRef(null);
  const aboutRef     = useRef(null);
  const skillsRef    = useRef(null);
  const educationRef = useRef(null);
  const projectsRef  = useRef(null);
  const ailabRef     = useRef(null);
  const contactRef   = useRef(null);

  const sRefs = { hero:heroRef, about:aboutRef, skills:skillsRef, education:educationRef, projects:projectsRef, ailab:ailabRef, contact:contactRef };

  // ── Custom cursor ──
  useEffect(() => {
    const dot = dotRef.current, ring = ringRef.current;
    if (!dot || !ring) return;
    const lerp = (a,b,n) => a+(b-a)*n;
    const onMM  = (e) => { cPos.current={x:e.clientX,y:e.clientY}; dot.style.left=e.clientX+'px'; dot.style.top=e.clientY+'px'; };
    const tick  = () => {
      rPos.current.x = lerp(rPos.current.x, cPos.current.x, .11);
      rPos.current.y = lerp(rPos.current.y, cPos.current.y, .11);
      ring.style.left=rPos.current.x+'px'; ring.style.top=rPos.current.y+'px';
      rafCur.current = requestAnimationFrame(tick);
    };
    const onOver = (e) => { if(e.target.closest('button,a,[role=button]')) ring.classList.add('h'); };
    const onOut  = (e) => { if(e.target.closest('button,a,[role=button]')) ring.classList.remove('h'); };
    document.addEventListener('mousemove', onMM);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout',  onOut);
    tick();
    return () => {
      document.removeEventListener('mousemove', onMM);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout',  onOut);
      cancelAnimationFrame(rafCur.current);
    };
  }, []);

  // ── Scroll progress + active section ──
  useEffect(() => {
    const onScroll = () => {
      setScrollPct((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
      Object.entries(sRefs).forEach(([id,ref]) => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        if (r.top <= 120 && r.bottom >= 120) setActiveS(id);
      });
      // Hero exit zoom — terminal zooms toward you and fades as you scroll past
      if (heroContentRef.current) {
        const p = Math.min(window.scrollY / (window.innerHeight * 0.8), 1);
        const scale   = 1 + p * 0.1;
        const opacity = Math.max(1 - p * 1.4, 0);
        heroContentRef.current.style.transform = `scale(${scale}) translateY(${-p * 40}px)`;
        heroContentRef.current.style.opacity   = opacity;
      }
      // Blob parallax — blobs drift at different rates
      if (blob1Ref.current) blob1Ref.current.style.transform = `translate(0, ${window.scrollY * 0.25}px)`;
      if (blob2Ref.current) blob2Ref.current.style.transform = `translate(0, ${window.scrollY * 0.12}px)`;
    };
    window.addEventListener('scroll', onScroll, { passive:true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Reveal on scroll (re-runs when showAll changes to pick up new cards) ──
  useEffect(() => {
    const obs = new IntersectionObserver(
      es => es.forEach(e => { if(e.isIntersecting) e.target.classList.add('on'); }),
      { threshold:.08 }
    );
    document.querySelectorAll('.reveal, .zoom-in, .line-grow').forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [showAll]);

  // ── Terminal typewriter ──
  useEffect(() => {
    const L = [
      '> Initializing portfolio...',
      '> Engineer: Ihtisham Ali',
      '> Focus: payments · system integration · applied AI',
      '> Stack: .NET · React · TypeScript · Azure',
      '> Status: Open to opportunities ✅',
    ];
    let cancelled = false;
    setLines([]);   // reset so StrictMode double-fire doesn't stack lines
    setTDone(false);
    (async () => {
      for (const l of L) {
        if (cancelled) return;
        await new Promise(r=>setTimeout(r,580));
        if (!cancelled) setLines(prev=>[...prev,l]);
      }
      await new Promise(r=>setTimeout(r,350));
      if (!cancelled) setTDone(true);
    })();
    return () => { cancelled=true; };
  }, []);

  const scrollTo  = (id) => { sRefs[id]?.current?.scrollIntoView({ behavior:'smooth' }); setNavOpen(false); };
  const toNavKey  = (l)  => l.toLowerCase().replace(/\s+/g,'');
  const askAbout  = (p)  => { setPreload(`Tell me about the ${p} project`); setChatOpen(true); };

  const runContactAI = async () => {
    if (!cTool.inp.trim()) return;
    const fresh = _rlGet('contact_ai');
    if (fresh.count >= CONTACT_MAX) {
      setCTool(p=>({...p,err:`Daily limit reached (${CONTACT_MAX}/day). Resets in ${_fmtReset(fresh.resetAt)}.`}));
      return;
    }
    setCTool(p=>({...p,load:true,err:'',out:''}));
    try {
      const out = await callAI('intro', [{ role:'user', content:cTool.inp }]);
      _rlBump('contact_ai');
      setCTool(p=>({...p,out,load:false}));
    } catch (e) {
      setCTool(p=>({...p,err:e.message || 'Something went wrong. Please try again.',load:false}));
    }
  };

  const nodeData = NODES.find(n=>n.id===skillNode);

  // ── RENDER ───────────────────────────────────────────────────────────────
  return (
    <ClickSpark sparkColor="#f59e0b" sparkRadius={22} sparkCount={8} sparkSize={9}>
    <div style={{ background:'#0c0b09', minHeight:'100vh', color:'#f1f5f9' }}>
      <style>{STYLES}</style>

      {/* cursors */}
      <div ref={dotRef}  className="cur-dot"/>
      <div ref={ringRef} className="cur-ring"/>

      {/* scroll progress */}
      <div className="spb" style={{ width:`${scrollPct}%` }}/>

      {/* ══ NAV ══════════════════════════════════════════════════════════════ */}
      <nav className="glass fixed top-0 left-0 right-0 z-50 px-6 py-4" style={{ borderBottom:'1px solid rgba(31,41,55,.45)' }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <button onClick={()=>scrollTo('hero')} className="f-space font-bold text-white" style={{ fontSize:'1.1rem', letterSpacing:'-0.02em' }}>
            Ihtisham <span style={{ background:'linear-gradient(135deg,#f59e0b,#fbbf24)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>Ali</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {NAV.map(l=>(
              <button key={l} onClick={()=>scrollTo(toNavKey(l))}>
                <Scramble text={l} active={activeS===toNavKey(l)}/>
              </button>
            ))}
          </div>

          <button className="md:hidden text-[#64748b]" onClick={()=>setNavOpen(!navOpen)}><Menu size={22}/></button>
        </div>

        {navOpen && (
          <div className="md:hidden mt-4 pb-2 flex flex-col gap-4" style={{ borderTop:'1px solid #292524', animation:'fiu .2s ease' }}>
            {NAV.map(l=>(
              <button key={l} onClick={()=>scrollTo(toNavKey(l))} className="text-left px-2">
                <Scramble text={l} active={activeS===toNavKey(l)}/>
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* ══ HERO ═════════════════════════════════════════════════════════════ */}
      <section ref={heroRef} style={{ minHeight:'100vh', maxHeight:'100vh', paddingTop:80, paddingBottom:32, position:'relative', display:'flex', alignItems:'center', overflow:'hidden' }}>
        {/* blobs */}
        <div ref={blob1Ref} style={{ position:'absolute',top:'0%',left:'-5%',width:700,height:700,borderRadius:'50%',background:'radial-gradient(circle,#f59e0b1e 0%,transparent 65%)',filter:'blur(80px)',animation:'blob1 22s ease-in-out infinite',pointerEvents:'none',willChange:'transform' }}/>
        <div ref={blob2Ref} style={{ position:'absolute',bottom:'-5%',right:'-5%',width:700,height:700,borderRadius:'50%',background:'radial-gradient(circle,#fbbf2414 0%,transparent 65%)',filter:'blur(90px)',animation:'blob2 28s ease-in-out infinite',pointerEvents:'none',willChange:'transform' }}/>
        {/* dot grid */}
        <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(#ffffff06 1px,transparent 1px)',backgroundSize:'28px 28px',pointerEvents:'none' }}/>
        <div style={{ position:'absolute',inset:0 }}><ParticleCanvas/></div>
        {/* 3D orbital rings — right side decoration */}
        <OrbitalRings size={520} style={{ position:'absolute', top:'50%', right:'-60px', transform:'translateY(-50%)', opacity:0.7, pointerEvents:'none' }}/>

        {/* ── SPLIT LAYOUT ── */}
        <div ref={heroContentRef} className="hero-content relative z-10 w-full max-w-6xl mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">

            {/* LEFT — identity */}
            <div className="flex-1 text-left">

              {/* Available badge */}
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-8"
                style={{ background:'#22c55e0d', border:'1px solid #22c55e30', animation:'heroFocus 1.2s cubic-bezier(0.16,1,0.3,1) both' }}
              >
                <div style={{ width:7,height:7,borderRadius:'50%',background:'#22c55e',boxShadow:'0 0 8px #22c55e',animation:'pr 2s ease-out infinite' }}/>
                <span className="text-xs text-[#22c55e]" style={{ fontWeight:500 }}>Available — open to full-time & freelance</span>
              </div>

              {/* Name */}
              <h1
                className="f-space font-bold"
                style={{ fontSize:'clamp(3.4rem,8vw,7.5rem)', lineHeight:0.95, letterSpacing:'-0.04em', animation:'heroFocus 1.6s cubic-bezier(0.16,1,0.3,1) .1s both' }}
              >
                <span className="text-white block">Ihtisham</span>
                <span className="block" style={{ filter:'drop-shadow(0 0 60px #f59e0b44)' }}>
                  <span style={{ background:'linear-gradient(135deg,#f59e0b 0%,#f97316 50%,#ef4444 100%)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Ali</span>
                </span>
              </h1>

              {/* Role */}
              <p
                className="text-[#64748b] mt-5 mb-3"
                style={{ fontSize:'clamp(1rem,1.8vw,1.15rem)', fontWeight:500, animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .22s both' }}
              >
                Software Engineer &nbsp;·&nbsp; Payments &amp; Integrations &nbsp;·&nbsp; Applied AI
              </p>

              {/* Tagline */}
              <p
                className="text-[#374151] leading-relaxed mb-10 max-w-lg"
                style={{ fontSize:'1rem', animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .32s both' }}
              >
                3.5 years building the systems hotels run on — payment platforms,
                PMS integrations, and the AI pipelines behind them.
              </p>

              {/* CTAs */}
              <div
                className="flex gap-3 flex-wrap mb-5"
                style={{ animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .4s both' }}
              >
                <MagBtn
                  onClick={()=>scrollTo('projects')}
                  className="px-8 py-3.5 rounded-2xl f-space font-semibold text-sm"
                  style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#fff', boxShadow:'0 0 50px #f59e0b50, 0 4px 24px #f59e0b30', fontSize:'0.95rem' }}
                >View My Work →</MagBtn>
                <MagBtn
                  onClick={()=>setChatOpen(true)}
                  className="px-8 py-3.5 rounded-2xl f-space font-semibold text-sm flex items-center gap-2"
                  style={{ border:'1.5px solid #f59e0b40', color:'#f59e0b', background:'#f59e0b0c', fontSize:'0.95rem' }}
                ><Bot size={16}/>Talk to My AI</MagBtn>
                <a
                  href="/resume.pdf" download
                  className="px-8 py-3.5 rounded-2xl f-space font-semibold text-sm flex items-center gap-2"
                  style={{ border:'1.5px solid #fbbf2440', color:'#e2e8f0', background:'#fbbf240c', fontSize:'0.95rem', textDecoration:'none', transition:'transform .4s cubic-bezier(.34,1.56,.64,1)' }}
                >↓ Resume</a>
              </div>

              {/* Quick social links below CTAs */}
              <div
                className="flex items-center gap-4 mb-3 flex-wrap"
                style={{ animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .46s both' }}
              >
                <a href="https://github.com/ihtisham938" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[#475569] text-xs transition-colors duration-200"
                  style={{ fontWeight:500 }}
                  onMouseEnter={e=>e.currentTarget.style.color='#f1f5f9'}
                  onMouseLeave={e=>e.currentTarget.style.color='#475569'}
                ><Github size={14}/>github.com/ihtisham938</a>
                <span className="text-[#292524]">|</span>
                <a href="https://www.linkedin.com/in/ihtisham-ali-29b1101b5/" target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[#475569] text-xs transition-colors duration-200"
                  style={{ fontWeight:500 }}
                  onMouseEnter={e=>e.currentTarget.style.color='#e2e8f0'}
                  onMouseLeave={e=>e.currentTarget.style.color='#475569'}
                ><Linkedin size={14}/>linkedin.com/in/ihtisham-ali-29b1101b5</a>
                <span className="text-[#292524]">|</span>
                <a href="mailto:ihtisham938@gmail.com"
                  className="flex items-center gap-1.5 text-[#475569] text-xs transition-colors duration-200"
                  style={{ fontWeight:500 }}
                  onMouseEnter={e=>e.currentTarget.style.color='#ef4444'}
                  onMouseLeave={e=>e.currentTarget.style.color='#475569'}
                ><Mail size={14}/>ihtisham938@gmail.com</a>
              </div>

              {/* Location line */}
              <div
                className="flex items-center gap-1.5 mb-14"
                style={{ animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .48s both' }}
              >
                <MapPin size={12} color="#475569"/>
                <span className="text-[#475569] text-xs f-mono">Islamabad, Pakistan · Remote-friendly · PKT (UTC+5)</span>
              </div>

              {/* Mini stats */}
              <div
                className="flex gap-10 pt-7"
                style={{ borderTop:'1px solid #292524', animation:'heroFocus 1.4s cubic-bezier(0.16,1,0.3,1) .5s both' }}
              >
                {[{val:'3.5', lbl:'Years'},{val:'8+', lbl:'Projects'},{val:'5', lbl:'AI Projects'}].map((s,i)=>(
                  <div key={i}>
                    <div className="f-space font-bold text-white" style={{ fontSize:'2rem', letterSpacing:'-0.03em', lineHeight:1 }}>{s.val}</div>
                    <div className="text-[#374151] text-xs mt-1" style={{ fontWeight:500 }}>{s.lbl}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — terminal card */}
            <div
              className="flex-none w-full lg:max-w-[430px]"
              style={{ animation:'heroFocus 1.8s cubic-bezier(0.16,1,0.3,1) .55s both' }}
            >
              <div
                className="term glass rounded-2xl overflow-hidden"
                style={{ boxShadow:'0 0 70px #f59e0b12, 0 0 120px #e2e8f00a, 0 20px 80px #00000080' }}
              >
                <div className="flex items-center gap-2 px-4 py-3" style={{ background:'#111111', borderBottom:'1px solid #242120' }}>
                  {['#ef4444','#ef4444','#22c55e'].map((c,i)=>(<div key={i} style={{ width:11,height:11,borderRadius:'50%',background:c,opacity:.85 }}/>))}
                  <span className="text-[11px] text-[#92400e] f-mono ml-2">ihtisham-ali.sh</span>
                </div>
                <div className="p-6 f-mono text-sm" style={{ minHeight:200 }}>
                  {lines.map((l,i)=>(
                    <div key={i} className="mb-1.5" style={{
                      color: l.includes('✅') ? '#22c55e'
                           : l.includes('Stack') ? '#e2e8f0'
                           : l.includes('Engineer') ? '#ef4444'
                           : '#f59e0b',
                      animation:'fiu .3s ease'
                    }}>{l}</div>
                  ))}
                  {!tDone && <span style={{ color:'#f59e0b', animation:'blink .75s step-end infinite' }}>▋</span>}
                </div>
              </div>

              {/* ── Mini chat card ── */}
              <div
                className="mt-4 rounded-2xl overflow-hidden"
                style={{ border:'1px solid #f59e0b28', background:'#111111', boxShadow:'0 0 40px #f59e0b10', animation:'float 6s ease-in-out 1s infinite' }}
              >
                {/* card header */}
                <div className="flex items-center gap-2.5 px-4 py-2.5" style={{ background:'#151412', borderBottom:'1px solid #292524' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0" style={{ background:'linear-gradient(135deg,#f59e0b,#fbbf24)' }}>
                    <Bot size={13} color="#fff"/>
                  </div>
                  <span className="text-xs font-semibold text-white">Ihtisham's AI Assistant</span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <div style={{ width:6,height:6,borderRadius:'50%',background:'#22c55e',boxShadow:'0 0 6px #22c55e',animation:'blink 2s ease-in-out infinite' }}/>
                    <span className="text-[10px] text-[#22c55e]">online</span>
                  </div>
                </div>

                {/* greeting bubble */}
                <div className="px-4 pt-3 pb-1">
                  <div className="text-xs text-[#94a3b8] leading-relaxed px-3 py-2.5 rounded-xl" style={{ background:'#f59e0b0d', border:'1px solid #f59e0b15' }}>
                    👋 Hi! Ask me anything — Ihtisham's skills, projects, availability, or stack.
                  </div>
                </div>

                {/* quick-fire chips */}
                <div className="px-4 pt-2 pb-3 flex flex-col gap-1.5">
                  {[
                    "What's his tech stack?",
                    "Is he available for hire?",
                    "Tell me about his projects",
                  ].map(q => (
                    <button
                      key={q}
                      onClick={() => { setPreload(q); setChatOpen(true); }}
                      className="text-left text-xs px-3 py-2 rounded-xl w-full transition-all duration-200 f-mono"
                      style={{ background:'#f59e0b08', border:'1px solid #f59e0b20', color:'#f59e0b' }}
                      onMouseEnter={e => { e.currentTarget.style.background='#f59e0b1a'; e.currentTarget.style.borderColor='#f59e0b44'; }}
                      onMouseLeave={e => { e.currentTarget.style.background='#f59e0b08'; e.currentTarget.style.borderColor='#f59e0b20'; }}
                    >{q} <span style={{ opacity:.5 }}>→</span></button>
                  ))}
                </div>

                {/* open full chat */}
                <button
                  onClick={() => setChatOpen(true)}
                  className="w-full py-2.5 text-xs f-space font-semibold transition-all duration-200"
                  style={{ background:'linear-gradient(135deg,#f59e0b15,#fbbf2410)', borderTop:'1px solid #292524', color:'#64748b' }}
                  onMouseEnter={e => { e.currentTarget.style.color='#f59e0b'; }}
                  onMouseLeave={e => { e.currentTarget.style.color='#64748b'; }}
                >Open full chat →</button>
              </div>
            </div>

          </div>
        </div>

        {/* scroll cue */}
        <div className="absolute bottom-8 left-1/2 flex flex-col items-center gap-1" style={{ transform:'translateX(-50%)', animation:'bounce 2.4s ease-in-out infinite' }}>
          <ChevronDown size={16} color="#78350f"/>
        </div>
      </section>

      {/* ── SCROLL VELOCITY TICKER ── */}
      <div style={{ padding:'2.5rem 0', overflow:'hidden', background:'#0c0b09', borderTop:'1px solid #292524', borderBottom:'1px solid #292524' }}>
        <ScrollVelocity
          texts={[
            '.NET · React · Next.js · TypeScript · Azure Functions · Service Bus · REST APIs · SignalR · Chrome MV3',
            'Payment Gateways · Azure Cognitive Services · PostgreSQL · SQL Server · EF Core · Socket.io · CI/CD · Code Review',
          ]}
          velocity={70}
          className="f-mono"
          style={{ fontSize:'clamp(.8rem,1.5vw,.95rem)', color:'#a16207', letterSpacing:'.04em', fontWeight:600, textTransform:'uppercase' }}
        />
      </div>

      {/* ══ ABOUT ════════════════════════════════════════════════════════════ */}
      <section ref={aboutRef} className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="zoom-in" style={{ '--i':0 }}>
            
            <h2 className="f-space font-bold text-4xl text-white mb-3">Who I Am</h2>
            <div className="line-grow mb-11" style={{ height:2, background:'linear-gradient(90deg,#f59e0b,#fbbf24,transparent)', borderRadius:2 }}/>
          </div>

          <div className="grid md:grid-cols-2 gap-14 items-start">
            {/* bio */}
            <div className="reveal" style={{ '--i':1 }}>
              <div className="space-y-4 text-[#94a3b8] leading-7 text-[.95rem]">
                <p>I'm a software engineer at <span className="text-[#f59e0b]">Meraki-IT Solution</span>, working remotely on production systems for a large South African hotel group. Three and a half years on the same domain, which is long enough to have <span className="text-white">built the thing, watched it strain, and rebuilt it properly</span>.</p>
                <p>Most of my work is <span className="text-white">integration</span>: making systems that were never designed to talk to each other do it reliably. Payment gateways, property-management systems, CRMs, kiosks, review platforms, messaging providers. The interesting problems are rarely the happy path — they're idempotency, ordering, partial failure, and what happens when a third party goes down mid-transaction.</p>
                <p>Right now I'm leading a ground-up rebuild moving the group off a legacy PMS vendor's SOAP and file-drop integration onto a modern event-driven platform — and building AI pipelines that turn raw operational data, like call-centre audio, into something a business can actually act on.</p>
              </div>

              <div
                className="inline-flex items-center gap-3 mt-8 px-4 py-2.5 rounded-full"
                style={{ background:'#071a0d', border:'1px solid #22c55e38' }}
              >
                <span style={{ display:'inline-block',width:7,height:7,borderRadius:'50%',background:'#22c55e',boxShadow:'0 0 8px #22c55e',flexShrink:0,animation:'blink 2s ease-in-out infinite' }}/>
                <span className="text-xs f-mono text-[#22c55e]">Exploring: LLM agents · RAG pipelines · AI-native UX</span>
              </div>
            </div>

            {/* stat cards */}
            <div className="space-y-4">
              {/* experience timeline */}
              <div className="reveal" style={{ '--i':2 }}>
                <div className="glass rounded-2xl p-5" style={{ border:'1px solid #292524' }}>
                  <div className="flex items-start gap-3 mb-4">
                    <span className="text-xl">💼</span>
                    <div>
                      <div className="f-space font-semibold text-white text-sm">Software Engineer</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[#f59e0b] text-xs font-medium">Meraki-IT Solution</span>
                        <span className="text-[#374151] text-xs">· Jun 2022 – Present</span>
                        <span className="f-mono text-[9px] px-1.5 py-0.5 rounded" style={{ background:'#22c55e0d',color:'#22c55e',border:'1px solid #22c55e25' }}>Active</span>
                      </div>
                    </div>
                  </div>
                  <ul className="space-y-1.5">
                    {[
                      'Built and own the group\'s payment platform — 4 gateways, VCC processing, reconciliation.',
                      'Leading the PMS migration: legacy SOAP/file-drop → .NET 10, Azure Functions + Service Bus.',
                      'Shipped a production AI pipeline turning call-centre audio into categorised operational insight.',
                      'Real-time systems over SignalR and Socket.io; Chrome MV3 extension used daily by front-desk staff.',
                      'Code review, agile sprints, cross-functional work with product & QA.',
                    ].map((b,idx)=>(
                      <li key={idx} className="text-[#64748b] text-xs leading-relaxed flex gap-2">
                        <span style={{ color:'#f59e0b',flexShrink:0 }}>▸</span>{b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* stat grid */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { lbl:'Projects Shipped',         val:8,   sfx:'+', icon:'🚀', d:'0s'   },
                  { lbl:'Languages & Frameworks',   val:10,  sfx:'+', icon:'⚡', d:'.8s'  },
                  { lbl:'Years Building',           val:3.5, sfx:'',  icon:'🔨', d:'1.6s' },
                  { lbl:'Current Focus',            val:null,text:'AI Systems', icon:'🤖', d:'2.4s' },
                ].map((s,i)=>(
                  <div key={i} className="reveal" style={{ '--i':i+3 }}>
                    <TiltCard
                      className="glass rounded-2xl p-4 h-full"
                      style={{ border:'1px solid #292524', animation:`float 6s ease-in-out ${s.d} infinite` }}
                    >
                      <div className="text-xl mb-1.5">{s.icon}</div>
                      <div className="f-space font-bold text-xl text-white">
                        {s.val!=null ? <Counter to={s.val} suffix={s.sfx}/> : s.text}
                      </div>
                      <div className="text-[#475569] text-xs mt-0.5">{s.lbl}</div>
                    </TiltCard>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ STATS ZOOM INTERSTITIAL ══════════════════════════════════════════ */}
      <StatsZoomSection/>

      {/* ══ SKILLS ═══════════════════════════════════════════════════════════ */}
      <section ref={skillsRef} className="py-20 px-6" style={{ background:'#111111' }}>
        <div className="max-w-6xl mx-auto">
          <div className="zoom-in" style={{ '--i':0 }}>
            
            <h2 className="f-space font-bold text-4xl text-white mb-3">Neural Stack</h2>
            <div className="line-grow mb-4" style={{ height:2, background:'linear-gradient(90deg,#fbbf24,#f59e0b,transparent)', borderRadius:2 }}/>
            <p className="text-[#475569] text-sm mb-12">Click any node to explore that skill category.</p>
          </div>

          {/* Neural canvas — click to explore a category */}
          <div className="reveal" style={{ '--i':1 }}>
            <div className="glass rounded-2xl" style={{ height:420, border:'1px solid #292524', position:'relative' }}>
              <NeuralCanvas activeNode={skillNode} onNodeClick={setSkillNode}/>
            </div>
            {nodeData && (
              <div
                className="mt-4 glass rounded-2xl p-5 text-center"
                style={{ border:`1px solid ${nodeData.color}33`, boxShadow:`0 0 28px ${nodeData.color}12`, animation:'fiu .3s ease' }}
              >
                <h3 className="f-space font-semibold mb-3" style={{ color:nodeData.color }}>{nodeData.label}</h3>
                <div className="flex flex-wrap gap-2 justify-center">
                  {nodeData.skills.map(s=>(
                    <span key={s} className="spill px-3 py-1 rounded-full text-sm f-mono"
                      style={{ background:nodeData.color+'1e', color:nodeData.color, border:`1px solid ${nodeData.color}33` }}
                    >{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Quick Scan ── */}
          <div className="mt-14 reveal" style={{ '--i':3 }}>
            <div className="flex items-baseline gap-3 mb-6">
              <h3 className="f-space font-semibold text-white text-lg">Full Stack at a Glance</h3>
              <span className="f-mono text-[10px] text-[#475569] uppercase tracking-widest">Quick Scan</span>
            </div>
            <div className="space-y-5">
              {Object.entries(PILLS).map(([cat, { c, bg, items }]) => (
                <div key={cat}>
                  <span className="f-mono text-[10px] uppercase tracking-widest block mb-2.5" style={{ color:c, opacity:.65 }}>{cat}</span>
                  <div className="flex flex-wrap gap-2">
                    {items.map(it => {
                      const isCore = CORE_SKILLS.has(it);
                      return (
                        <span
                          key={it}
                          className="spill inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs f-mono"
                          style={{ background:bg, color:c, border:`1px solid ${c}${isCore ? '55' : '2a'}`, fontWeight: isCore ? 600 : 400 }}
                          onMouseEnter={e => e.currentTarget.style.boxShadow=`0 0 12px ${c}44`}
                          onMouseLeave={e => e.currentTarget.style.boxShadow='none'}
                        >
                          {isCore && <span style={{ color:'#f59e0b', fontSize:9, lineHeight:1 }}>★</span>}
                          {it}
                          {isCore && (
                            <span className="f-mono" style={{ fontSize:8, padding:'1px 5px', borderRadius:99, background:'#f59e0b18', color:'#f59e0b', border:'1px solid #f59e0b33', letterSpacing:'.03em' }}>Core</span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* ══ EDUCATION ════════════════════════════════════════════════════════ */}
      <section ref={educationRef} className="py-20 px-6" style={{ background:'#0c0b09' }}>
        <div className="max-w-6xl mx-auto">
          <div className="zoom-in" style={{ '--i':0 }}>
            <h2 className="f-space font-bold text-4xl text-white mb-3">Education & Certifications</h2>
            <div className="line-grow mb-12" style={{ height:2, background:'linear-gradient(90deg,#fbbf24,#f59e0b,transparent)', borderRadius:2 }}/>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Degree */}
            <div className="reveal" style={{ '--i':1 }}>
              <TiltCard className="glass h-full rounded-2xl p-6" style={{ border:'1px solid #292524' }}>
                <div className="flex items-start gap-4">
                  <div className="text-3xl">🎓</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="f-space font-semibold text-white text-[.95rem]">Bachelor of Software Engineering</h3>
                      <span className="f-mono text-[9px] px-2 py-0.5 rounded" style={{ background:'#fbbf2412',color:'#e2e8f0',border:'1px solid #fbbf2430' }}>2018 – 2022</span>
                    </div>
                    <p className="text-[#f59e0b] text-sm font-medium mb-3">Comsats University Islamabad</p>
                    <p className="text-[#64748b] text-xs leading-relaxed">Graduated with a strong foundation in software engineering principles, systems design, and databases. Applied this directly at Meraki-IT Solution — shipping production systems since graduation day one.</p>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {['Data Structures','Algorithms','Software Engineering','Database Systems','Operating Systems','OOP','Computer Networks','UML'].map(c=>(
                        <span key={c} className="px-2 py-0.5 rounded text-[10px] f-mono" style={{ background:'#fbbf2410',color:'#e2e8f0',border:'1px solid #fbbf2420' }}>{c}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </TiltCard>
            </div>

            {/* Certifications & Learning */}
            <div className="flex flex-col gap-4">
              {[
                {
                  icon:'☁️', title:'Microsoft Azure Fundamentals (AZ-900)',
                  org:'Microsoft Learn', year:'2023',
                  color:'#e2e8f0', desc:'Cloud concepts, Azure services, and deployment models. Directly applied to containerised production deployments.',
                },
                {
                  icon:'🤖', title:'Generative AI & LLM Engineering',
                  org:'DeepLearning.AI / Coursera', year:'2024',
                  color:'#ef4444', desc:'Prompt engineering, RAG pipelines, LLM integration, and AI-native product patterns.',
                },
              ].map((cert,i)=>(
                <div key={i} className="reveal" style={{ '--i':i+2 }}>
                  <TiltCard className="glass rounded-2xl p-5" style={{ border:'1px solid #292524' }}>
                    <div className="flex items-start gap-3">
                      <span className="text-xl">{cert.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-0.5">
                          <h4 className="f-space font-semibold text-white text-xs leading-snug">{cert.title}</h4>
                          <span className="f-mono text-[9px] shrink-0" style={{ color:cert.color }}>{cert.year}</span>
                        </div>
                        <p className="text-xs mb-2" style={{ color:cert.color }}>{cert.org}</p>
                        <p className="text-[#475569] text-xs leading-relaxed">{cert.desc}</p>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ PROJECTS — sticky blur-zoom showcase ════════════════════════════ */}
      <div ref={projectsRef}>
        <ProjectsZoomSection
          projects={PROJECTS}
          askAbout={askAbout}
          showAll={showAll}
          setShowAll={setShowAll}
        />
      </div>

      {/* ══ AI LAB ═══════════════════════════════════════════════════════════ */}
      <section ref={ailabRef} className="py-20 px-6" style={{ background:'#111111' }}>
        <div className="max-w-6xl mx-auto">
          <div className="zoom-in" style={{ '--i':0 }}>
            
            <h2 className="f-space font-bold text-4xl text-white mb-3">AI Lab</h2>
            <div className="line-grow mb-4" style={{ height:2, background:'linear-gradient(90deg,#ef4444,#f59e0b,transparent)', borderRadius:2 }}/>
            <p className="text-[#475569] mb-4 max-w-lg text-sm">These aren't mockups. Real AI tools running live on Gemini. Try them.</p>
            <p className="text-[#374151] mb-12 max-w-lg text-xs f-mono">Interactive demos powered by Gemini API — see production AI work in Projects ↑</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="reveal" style={{ '--i':1 }}>
              <AICard
                icon="🔍" title="Code Explainer" desc="Paste any code — get a plain-English breakdown"
                multi={true} ph="// paste your code here…" btn="Explain with AI"
                limitKey="code_explain" mode="explain"
              />
            </div>
            <div className="reveal" style={{ '--i':2 }}>
              <AICard
                icon="🧠" title="Stack Recommender" desc="Describe your idea — get an opinionated tech stack"
                multi={false} ph="A real-time collaboration tool for remote teams…" btn="Recommend a Stack"
                limitKey="stack_rec" mode="stack"
              />
            </div>
            <div className="reveal" style={{ '--i':3 }}>
              <AICard
                icon="🛡️" title="Code Reviewer" desc="Get structured feedback: bugs, improvements, verdict"
                multi={true} ph="// paste code for review…" btn="Review my Code"
                limitKey="code_review" mode="review"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══════════════════════════════════════════════════════════ */}
      <section ref={contactRef} className="py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <div className="zoom-in" style={{ '--i':0 }}>
            
            <h2 className="f-space font-bold text-4xl text-white mb-3">Let's Build Something</h2>
            <div className="line-grow mb-4" style={{ height:2, background:'linear-gradient(90deg,#22c55e,#f59e0b,transparent)', borderRadius:2 }}/>
            <p className="text-[#475569] text-sm mb-14">Open to full-time roles, freelance contracts, and interesting collaborations — especially anything involving payments, system integration, or applied AI.</p>
          </div>

          {/* ── Contact Form ── */}
          <div className="glass rounded-2xl p-6 mb-8 text-left reveal" style={{ '--i':1, border:'1px solid #292524' }}>
            <h3 className="f-space font-semibold text-white text-sm mb-1">Send a Message</h3>
            <p className="text-[#475569] text-xs mb-5">Direct line to my inbox — I reply within 24 hours.</p>
            <form
              className="space-y-3"
              onSubmit={e => {
                e.preventDefault();
                const { name, email, message } = cForm;
                window.location.href = `mailto:ihtisham938@gmail.com?subject=Portfolio contact from ${encodeURIComponent(name)}&body=${encodeURIComponent(`From: ${name}\nEmail: ${email}\n\n${message}`)}`;
                setCForm(p => ({ ...p, sent:true }));
              }}
            >
              <input
                required
                className="w-full rounded-xl p-3 text-sm text-[#f1f5f9] outline-none"
                style={{ background:'#111111', border:'1px solid #292524', transition:'border-color .2s' }}
                placeholder="Your name"
                value={cForm.name}
                onChange={e => setCForm(p => ({ ...p, name:e.target.value }))}
                onFocus={e => e.target.style.borderColor='#f59e0b'}
                onBlur={e  => e.target.style.borderColor='#292524'}
              />
              <input
                required type="email"
                className="w-full rounded-xl p-3 text-sm text-[#f1f5f9] outline-none"
                style={{ background:'#111111', border:'1px solid #292524', transition:'border-color .2s' }}
                placeholder="your@email.com"
                value={cForm.email}
                onChange={e => setCForm(p => ({ ...p, email:e.target.value }))}
                onFocus={e => e.target.style.borderColor='#f59e0b'}
                onBlur={e  => e.target.style.borderColor='#292524'}
              />
              <textarea
                required rows={4}
                className="w-full rounded-xl p-3 text-sm text-[#f1f5f9] outline-none resize-none"
                style={{ background:'#111111', border:'1px solid #292524', transition:'border-color .2s' }}
                placeholder="What are you working on?"
                value={cForm.message}
                onChange={e => setCForm(p => ({ ...p, message:e.target.value }))}
                onFocus={e => e.target.style.borderColor='#f59e0b'}
                onBlur={e  => e.target.style.borderColor='#292524'}
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl f-space font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-200"
                style={{ background:'linear-gradient(135deg,#f59e0b,#d97706)', color:'#0c0b09' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow='0 0 32px #f59e0b40'}
                onMouseLeave={e => e.currentTarget.style.boxShadow='none'}
              >
                <Send size={14}/> Send Message
              </button>
              {cForm.sent && <p className="text-[#22c55e] text-xs text-center f-mono">Opening your mail client…</p>}
            </form>
          </div>

          {/* AI Intro Generator */}
          <TiltCard
            className="gb rounded-2xl p-8 mb-12 text-left reveal"
            style={{ background:'#151412', '--i':2 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={15} color="#f59e0b"/>
              <span className="f-space font-semibold text-white text-sm">AI Introduction Generator</span>
            </div>
            <p className="text-[#475569] text-xs mb-4">Describe your company or project — get a personalized intro email from Ihtisham, tailored to you.</p>
            <input
              className="w-full rounded-xl p-3 text-sm text-[#f1f5f9] outline-none mb-4"
              style={{ background:'#111111', border:'1px solid #292524', transition:'border-color .2s' }}
              placeholder="We're building an AI-powered hospitality SaaS…"
              value={cTool.inp}
              onChange={e=>setCTool(p=>({...p,inp:e.target.value}))}
              onFocus={e=>e.target.style.borderColor='#f59e0b'}
              onBlur={e=>e.target.style.borderColor='#292524'}
              onKeyDown={e=>e.key==='Enter'&&runContactAI()}
            />
            <MagBtn
              onClick={runContactAI} disabled={cTool.load||!cTool.inp.trim()}
              className="w-full py-3 rounded-xl f-space font-semibold text-sm mb-4"
              style={{
                background: cTool.inp.trim()&&!cTool.load ? 'linear-gradient(135deg,#f59e0b,#d97706)' : '#292524',
                color: cTool.inp.trim()&&!cTool.load ? '#061510' : '#475569',
              }}
            >
              {cTool.load
                ? <span className="flex items-center justify-center gap-1.5">{[0,.2,.4].map((d,i)=><span key={i} style={{ display:'inline-block',width:6,height:6,borderRadius:'50%',background:'#475569',animation:`dp 1.4s ease ${d}s infinite` }}/>)}</span>
                : '✨ Generate My Intro Email'
              }
            </MagBtn>
            {cTool.err && <p className="text-[#ef4444] text-xs mb-3">{cTool.err}</p>}
            {cTool.out && (
              <div
                className="rounded-xl p-4 text-xs f-mono text-[#e7e5e4] leading-relaxed"
                style={{ background:'#0a0908', border:'1px solid #292524', whiteSpace:'pre-wrap', animation:'fi .4s ease', boxShadow:'inset 0 0 24px #f59e0b09' }}
              >{cTool.out}</div>
            )}
          </TiltCard>

          {/* resume download */}
          <div className="reveal mb-8" style={{ '--i':3 }}>
            <a
              href="/resume.pdf" download
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl f-space font-semibold text-sm w-full justify-center"
              style={{ background:'linear-gradient(135deg,#fbbf24,#f59e0b)', color:'#fff', boxShadow:'0 0 40px #fbbf2430', textDecoration:'none', transition:'transform .3s, box-shadow .3s' }}
              onMouseEnter={e=>{ e.currentTarget.style.transform='scale(1.03)'; e.currentTarget.style.boxShadow='0 0 60px #e2e8f045'; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 0 40px #fbbf2430'; }}
            >↓ Download Resume / CV</a>
            <p className="text-[#374151] text-xs text-center mt-2">PDF · Updated 2026</p>
          </div>

          {/* social links */}
          <div className="flex items-center justify-center gap-5 mb-14 reveal" style={{ '--i':4 }}>
            {[
              { icon:<Github size={20}/>,   href:'https://github.com/ihtisham938',                              lbl:'GitHub'   },
              { icon:<Linkedin size={20}/>, href:'https://www.linkedin.com/in/ihtisham-ali-29b1101b5/',        lbl:'LinkedIn' },
              { icon:<Mail size={20}/>,     href:'mailto:ihtisham938@gmail.com',                               lbl:'Email'    },
            ].map(({ icon,href,lbl })=>(
              <a
                key={lbl} href={href}
                target={lbl!=='Email'?'_blank':undefined} rel="noopener noreferrer"
                className="w-12 h-12 glass rounded-xl flex items-center justify-center text-[#475569] transition-all duration-300"
                onMouseEnter={e=>{ e.currentTarget.style.color='#f59e0b'; e.currentTarget.style.transform='rotate(8deg) scale(1.18)'; e.currentTarget.style.boxShadow='0 0 22px #f59e0b33'; }}
                onMouseLeave={e=>{ e.currentTarget.style.color='#475569'; e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow=''; }}
                title={lbl}
              >{icon}</a>
            ))}
          </div>

          <p className="f-mono text-[#64748b] text-xs reveal" style={{ '--i':5 }}>
            Ihtisham Ali · Built with React + Gemini · 2026
          </p>
        </div>
      </section>

      {/* ══ CHATBOT ══════════════════════════════════════════════════════════ */}
      <Chatbot
        open={chatOpen} onClose={()=>setChatOpen(false)}
        preload={preload} onConsumed={()=>setPreload('')}
      />

      {/* floating chat button */}
      {!chatOpen && (
        <button
          onClick={()=>setChatOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl"
          style={{ background:'linear-gradient(135deg,#f59e0b,#fbbf24)', boxShadow:'0 8px 40px #f59e0b50', padding:'12px 18px', transition:'transform .3s, box-shadow .3s' }}
          onMouseEnter={e=>{ e.currentTarget.style.transform='scale(1.06)'; e.currentTarget.style.boxShadow='0 8px 56px #f59e0b70'; }}
          onMouseLeave={e=>{ e.currentTarget.style.transform='scale(1)'; e.currentTarget.style.boxShadow='0 8px 40px #f59e0b50'; }}
        >
          <Bot size={18} color="#fff"/>
          <span className="f-space font-semibold text-white text-sm">Chat with my AI</span>
        </button>
      )}
    </div>
    </ClickSpark>
  );
}
