import { lazy, Suspense, useEffect, useState } from 'react';
import {
  PaymentFlow, MigrationDiagram, PipelineDiagram, DashboardLayout,
  MiddlewareDiagram, ExtensionDiagram, RealtimeDiagram, ReviewsDiagram,
} from './diagrams.jsx';
import {
  CONTACT, METRICS, STACK, SERVICES, SYSTEMS, MORE_SYSTEMS, CATCH_ALL, PHASES,
  TX_STATES, AI_PROOF, SHOWCASE,
} from './content.js';
import AskBar from './components/AskBar.jsx';
import EvidenceDemo from './components/EvidenceDemo.jsx';
import Lab from './Lab.jsx';
import CaseStudy from './CaseStudy.jsx';
import { Analytics } from '@vercel/analytics/react';

/* three.js is the heaviest dependency on the page, so it loads after first paint. */
const Scene3D = lazy(() => import('./components/Scene3D.jsx'));

const NAV = [
  { id: 'proof', label: 'Proof' },
  { id: 'build', label: 'Capabilities' },
  { id: 'systems', label: 'Systems' },
  { id: 'work', label: 'Process' },
];

function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  return hash;
}

/* Fades blocks in as they arrive. Reduced-motion users just get the content. */
function useReveal(dep) {
  useEffect(() => {
    const els = [...document.querySelectorAll('[data-r]:not(.in)')];
    if (!els.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [dep]);
}

const VISUALS = {
  payments: PaymentFlow,
  migration: MigrationDiagram,
  pipeline: PipelineDiagram,
  middleware: MiddlewareDiagram,
  extension: ExtensionDiagram,
  realtime: RealtimeDiagram,
  reviews: ReviewsDiagram,
};

function DiagramPanel({ system }) {
  const D = VISUALS[system.visual];
  return (
    <div className="dgm">
      <div className="dgm-h">
        <span className="lbl">{system.diagramLabel}</span>
        <span className={`lbl ${system.diagramTag.tone}`}>{system.diagramTag.text}</span>
      </div>
      <div className="dgm-b scroll">{D ? <D /> : null}</div>
      <div className="dgm-f">{system.caption}</div>
    </div>
  );
}

/* Section header: a hairline with the index on it, then the heading. */
function Head({ n, label, children, lede }) {
  return (
    <div className="x-head" data-r>
      <div className="x-rule"><span>{n}</span><span>{label}</span></div>
      <h2 className="x-h2">{children}</h2>
      {lede && <p className="x-lede">{lede}</p>}
    </div>
  );
}

export default function App() {
  const hash = useHashRoute();
  const caseSlug = (/^#\/case\/([\w-]+)$/.exec(hash) || [])[1];
  const labSlug = (/^#\/lab\/([\w-]+)$/.exec(hash) || [])[1];
  const subpage = Boolean(caseSlug || labSlug);
  const [sys, setSys] = useState(0);

  useEffect(() => {
    if (subpage) { window.scrollTo(0, 0); return; }
    const id = hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView();
  }, [hash, subpage]);

  useReveal(hash + sys);

  const s = SYSTEMS[sys];
  const ai = SERVICES[0];
  const rest = SERVICES.slice(1);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <div className="x-grain" aria-hidden="true" />

      <header className="x-nav">
        <div className="wrap x-nav-in">
          <a className="x-brand" href="#" onClick={() => { if (!subpage) window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <span className="x-logo" aria-hidden="true">IA</span>
            <span>Ihtisham Ali</span>
          </a>
          <nav aria-label="Sections" className="x-links">
            {NAV.map((n) => <a key={n.id} href={`#${n.id}`}>{n.label}</a>)}
            <a href="#/lab/extract" className="x-live">Live demo</a>
          </nav>
          <div className="x-nav-r">
            <a href="#ask" className="x-askbtn">Ask AI <kbd>Ctrl K</kbd></a>
            <a href="#contact" className="x-cta-s">Hire me</a>
          </div>
        </div>
      </header>

      {labSlug ? <Lab slug={labSlug} /> : caseSlug ? <CaseStudy slug={caseSlug} /> : (
        <main id="main">
          {/* ── hero ────────────────────────────────────────────── */}
          <section className="x-hero">
            <div className="wrap x-hero-grid">
              <div className="x-hero-l">
                <p className="x-status" data-r>
                  <i aria-hidden="true" />
                  {CONTACT.availability} <span>/</span> {CONTACT.engagements.toLowerCase()} <span>/</span> {CONTACT.based}
                </p>
                <h1 className="x-h1" data-r>
                  I build AI that <em>shows its work.</em>
                </h1>
                <p className="x-sub" data-r>
                  Full-stack engineer on <b>.NET, Next.js and Azure</b>. I put LLMs and automation
                  into real systems, with the checks around them that make the output safe to
                  believe. Ask the portfolio below. It is a live model, not a form.
                </p>
                <div data-r><AskBar /></div>
              </div>

              <div className="x-hero-r" data-r>
                <Suspense fallback={null}><Scene3D /></Suspense>
                <p className="x-cap">
                  Five stages, one pipeline. When one fails, work queues in front of it and the
                  rest keep moving. Move the pointer to tilt it, scroll to pull it apart.
                </p>
              </div>
            </div>

            <div className="wrap">
              <dl className="x-stats" data-r>
                {METRICS.map((m) => (
                  <div key={m.label}>
                    <dt className={`num ${m.tone}`}>{m.figure}</dt>
                    <dd>{m.label}</dd>
                  </div>
                ))}
              </dl>
              <div className="x-stack" data-r>
                {STACK.map((g) => (
                  <div key={g.label}>
                    <span className="x-stack-h">{g.label}</span>
                    <p>{g.items.join(' · ')}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── proof ───────────────────────────────────────────── */}
          <section id="proof" className="x-sec">
            <div className="wrap">
              <Head n="01" label="Applied AI">
                Don&rsquo;t trust the model. <em>Check it.</em>
              </Head>
              <div className="x-proof">
                <div data-r>
                  <p className="x-lede">
                    Reading an invoice with an LLM is a weekend project. Trusting the result enough
                    to post it to a ledger is the actual work. Every field here has to carry a
                    quote from the source, and the quote has to exist. If it doesn&rsquo;t, the
                    field is thrown out.
                  </p>
                  <ul className="x-ticks">
                    {AI_PROOF.points.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                  <div className="x-row">
                    <a className="btn" href="#/lab/extract">Try it on your own text</a>
                    <a className="btn ghost" href="#/case/speech-benchmark">How I chose a speech model</a>
                  </div>
                </div>
                <div data-r><EvidenceDemo /></div>
              </div>
            </div>
          </section>

          {/* ── capabilities ────────────────────────────────────── */}
          <section id="build" className="x-sec">
            <div className="wrap">
              <Head n="02" label="Capabilities">
                Whole systems, <em>not one layer.</em>
              </Head>
              <div className="x-grid">
                <article className="x-cell x-s4 x-ai" data-r>
                  <p className="x-tag">{ai.tag}</p>
                  <h3>{ai.title}</h3>
                  <p>{ai.body}</p>
                  <ul className="x-pts">{ai.points.map((p) => <li key={p}>{p}</li>)}</ul>
                </article>
                {rest.map((t, i) => (
                  <article key={t.title} className={`x-cell ${i === 4 ? 'x-s3' : 'x-s2'}`} data-r>
                    <p className="x-tag">{t.tag}</p>
                    <h3>{t.title}</h3>
                    <p>{t.body}</p>
                    <ul className="x-pts">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  </article>
                ))}
                <article className="x-cell x-s3 x-open" data-r>
                  <p className="x-tag">{CATCH_ALL.heading}</p>
                  <h3>Something without a name yet?</h3>
                  <p>{CATCH_ALL.line}</p>
                  <ul className="x-pts">
                    {CATCH_ALL.examples.map((e) => <li key={e}>{e}</li>)}
                  </ul>
                </article>
              </div>
            </div>
          </section>

          {/* ── systems ─────────────────────────────────────────── */}
          <section id="systems" className="x-sec">
            <div className="wrap">
              <Head n="03" label="Shipped"
                lede="Client-owned code, so this shows architecture and scope only. No client names, no proprietary detail.">
                Systems running <em>in production.</em>
              </Head>

              <div className="x-tabs" role="tablist" data-r>
                {SYSTEMS.map((t, i) => (
                  <button key={t.id} type="button" role="tab" aria-selected={sys === i}
                    className={sys === i ? 'on' : ''} onClick={() => setSys(i)}>
                    <span>0{i + 1}</span>{t.chips[0].text}
                  </button>
                ))}
              </div>

              <article className="x-sys" key={s.id}>
                <div className="x-sys-l">
                  <div className="meta">
                    {s.chips.map((c) => <span className={`chip ${c.kind}`} key={c.text}>{c.text}</span>)}
                  </div>
                  <h3>{s.title}</h3>
                  <p className="desc">{s.desc}</p>
                  <p className="stack">{s.stack}</p>
                  {s.caseSlug && (
                    <a className="cs-link" href={`#/case/${s.caseSlug}`}>Read how the model got chosen &rarr;</a>
                  )}
                  {s.states && (
                    <div className="x-states">
                      {TX_STATES.map((st) => (
                        <span key={st.name}><i aria-hidden="true" style={{ background: st.dot }} />{st.name}</span>
                      ))}
                    </div>
                  )}
                </div>
                <DiagramPanel system={s} />
              </article>

              <p className="x-sub-h" data-r>Four more, same bar &middot; all in production</p>
              <div className="more">
                {MORE_SYSTEMS.map((m) => (
                  <article className="more-card" key={m.id} data-r>
                    <DiagramPanel system={m} />
                    <div className="more-body">
                      <span className="chip on">{m.tag}</span>
                      <h3>{m.title}</h3>
                      <p className="line">{m.line}</p>
                      <dl className="facts">
                        {m.facts.map(([k, v]) => (
                          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                        ))}
                      </dl>
                      <p className="stack">{m.stack}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="x-own" data-r>
                <div>
                  <p className="x-eyebrow">{SHOWCASE.label}</p>
                  <h3>{SHOWCASE.title}</h3>
                  <p>{SHOWCASE.body}</p>
                  <ul className="x-ticks">{SHOWCASE.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  <div className="x-row">
                    <a href={`#/case/${SHOWCASE.slug}`} className="btn">Read the case study</a>
                  </div>
                </div>
                <div className="dgm">
                  <div className="dgm-h">
                    <span className="lbl">Layout · numbered in reading order</span>
                    <span className="lbl c1">own work</span>
                  </div>
                  <div className="dgm-b scroll"><DashboardLayout /></div>
                </div>
              </div>
            </div>
          </section>

          {/* ── process ─────────────────────────────────────────── */}
          <section id="work" className="x-sec">
            <div className="wrap">
              <Head n="04" label="Process">
                Three phases, <em>in this order.</em>
              </Head>
              <ol className="x-steps">
                {PHASES.map((p, i) => (
                  <li key={p.key} data-r>
                    <span className="x-n">0{i + 1}</span>
                    <div>
                      <h3>{p.title}</h3>
                      <p>{p.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── contact ─────────────────────────────────────────── */}
          <section id="contact" className="x-sec x-contact">
            <div className="wrap">
              <Head n="05" label="Next step">
                Tell me what&rsquo;s breaking, <em>or what to build.</em>
              </Head>
              <div className="x-contact-in" data-r>
                <div>
                  <p className="x-lede">
                    A first call is thirty minutes and costs nothing. If it has to stay correct
                    under load, I have probably built a version of it.
                  </p>
                  <div className="x-row">
                    <a className="btn" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}>Start the conversation</a>
                    <a className="btn ghost" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                  </div>
                </div>
                <dl className="x-facts">
                  <div><dt>Email</dt><dd>{CONTACT.email}</dd></div>
                  <div><dt>Response</dt><dd>{CONTACT.response}</dd></div>
                  <div><dt>Availability</dt><dd className="ok">{CONTACT.availability}</dd></div>
                  <div><dt>Engagements</dt><dd>{CONTACT.engagements}</dd></div>
                  <div><dt>Based</dt><dd>{CONTACT.based}</dd></div>
                </dl>
              </div>
            </div>
          </section>
        </main>
      )}

      <footer className="x-foot">
        <div className="wrap">
          <span>&copy; {new Date().getFullYear()} Ihtisham Ali &middot; software that holds up in production</span>
          <span>
            <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">CV</a>
          </span>
        </div>
      </footer>

      <Analytics />
    </>
  );
}
