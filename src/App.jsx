import { useEffect, useState } from 'react';
import {
  PaymentFlow, MigrationDiagram, PipelineDiagram, DashboardLayout,
  MiddlewareDiagram, ExtensionDiagram, RealtimeDiagram, ReviewsDiagram,
} from './diagrams.jsx';
import {
  CONTACT, METRICS, STACK, SERVICES, SYSTEMS, MORE_SYSTEMS, CATCH_ALL, PHASES,
  TX_STATES, SHOWCASE,
} from './content.js';
import AskBar from './components/AskBar.jsx';
import EvidenceDemo from './components/EvidenceDemo.jsx';
import Lab from './Lab.jsx';
import CaseStudy from './CaseStudy.jsx';
import { Analytics } from '@vercel/analytics/react';

const NAV = [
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

/* One grid for everything shipped: the drawing and the title are always on
   show, the explanation opens on request. The first three carry a paragraph,
   the rest carry facts, so a tile takes whichever it has. */
const TILES = [
  ...SYSTEMS.map((s) => ({ ...s, tag: s.chips[0].text, status: s.chips[1].text, body: s.desc })),
  ...MORE_SYSTEMS.map((m) => ({ ...m, status: 'In production', body: m.line })),
  {
    id: SHOWCASE.slug, tag: SHOWCASE.label, status: 'Public', title: SHOWCASE.title, visual: 'dashboard',
    body: SHOWCASE.body, points: SHOWCASE.points, stack: SHOWCASE.stack, caseSlug: SHOWCASE.slug, caseLabel: 'Read the case study',
  },
];

function Tile({ t }) {
  const D = t.visual === 'dashboard' ? DashboardLayout : VISUALS[t.visual];
  return (
    <article className="x-tile" data-r>
      <div className="x-tile-v dgm-b scroll">{D ? <D /> : null}</div>
      <div className="x-tile-b">
        <p className="x-tag">{t.tag} <span className={t.status === 'In flight' ? '' : 'ok'}>· {t.status}</span></p>
        <h3>{t.title}</h3>
        <details className="x-more">
          <summary>How it works</summary>
          <p>{t.body}</p>
          {t.caption && <p>{t.caption}</p>}
          {t.facts && (
            <dl className="facts">
              {t.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          )}
          {t.points && <ul className="x-ticks">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>}
          {t.states && (
            <div className="x-states">
              {TX_STATES.map((st) => (
                <span key={st.name}><i aria-hidden="true" style={{ background: st.dot }} />{st.name}</span>
              ))}
            </div>
          )}
          <p className="stack">{t.stack}</p>
          {t.caseSlug && (
            <a className="cs-link" href={`#/case/${t.caseSlug}`}>{t.caseLabel || 'Read how the model got chosen'} &rarr;</a>
          )}
        </details>
      </div>
    </article>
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

  useEffect(() => {
    if (subpage) { window.scrollTo(0, 0); return; }
    const id = hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView();
  }, [hash, subpage]);

  useReveal(hash);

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
                  {CONTACT.availability} <span>/</span> {CONTACT.based}
                </p>
                <h1 className="x-h1" data-r>
                  I build AI that <em>shows its work.</em>
                </h1>
                <p className="x-sub" data-r>
                  Full-stack engineer on <b>.NET, Next.js and Azure</b>. Every answer my systems
                  give points at its source, or it doesn&rsquo;t ship.
                </p>
                <div className="x-row" data-r>
                  <a className="btn" href="#/lab/extract">Try it on your own text</a>
                  <a className="btn ghost" href="#systems">See shipped systems</a>
                </div>
              </div>
              <div className="x-hero-r" data-r><EvidenceDemo /></div>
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
              <details className="x-more x-stackd">
                <summary>Full stack</summary>
                <div className="x-stack">
                  {STACK.map((g) => (
                    <div key={g.label}>
                      <span className="x-stack-h">{g.label}</span>
                      <p>{g.items.join(' · ')}</p>
                    </div>
                  ))}
                </div>
              </details>
            </div>
          </section>

          {/* ── ask ─────────────────────────────────────────────── */}
          <section className="x-sec x-askband">
            <div className="wrap" data-r>
              <p className="x-eyebrow">Ask the portfolio</p>
              <AskBar />
            </div>
          </section>

          {/* ── capabilities ────────────────────────────────────── */}
          <section id="build" className="x-sec">
            <div className="wrap">
              <Head n="01" label="Capabilities">
                Whole systems, <em>not one layer.</em>
              </Head>
              <div className="x-grid">
                {[ai, ...rest].map((t, i) => (
                  <article key={t.title} className={`x-cell ${i === 0 ? 'x-s4' : i === 5 ? 'x-s3' : 'x-s2'}`} data-r>
                    <p className="x-tag">{t.tag}</p>
                    <h3>{t.title}</h3>
                    <p>{t.body}</p>
                    <details className="x-more">
                      <summary>Includes</summary>
                      <ul className="x-pts">{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    </details>
                  </article>
                ))}
                <article className="x-cell x-s3 x-open" data-r>
                  <p className="x-tag">{CATCH_ALL.heading}</p>
                  <h3>Something without a name yet?</h3>
                  <p>{CATCH_ALL.line}</p>
                  <details className="x-more">
                    <summary>Also built</summary>
                    <ul className="x-pts">{CATCH_ALL.examples.map((e) => <li key={e}>{e}</li>)}</ul>
                  </details>
                </article>
              </div>
            </div>
          </section>

          {/* ── systems ─────────────────────────────────────────── */}
          <section id="systems" className="x-sec">
            <div className="wrap">
              <Head n="02" label="Shipped" lede="Client code stays private, so these show architecture only.">
                Systems running <em>in production.</em>
              </Head>
              <div className="x-tiles">
                {TILES.map((t) => <Tile key={t.id} t={t} />)}
              </div>
            </div>
          </section>

          {/* ── process ─────────────────────────────────────────── */}
          <section id="work" className="x-sec">
            <div className="wrap">
              <Head n="03" label="Process">
                Three phases, <em>in this order.</em>
              </Head>
              <ol className="x-steps">
                {PHASES.map((p, i) => (
                  <li key={p.key} data-r>
                    <span className="x-n">0{i + 1}</span>
                    <details className="x-more x-step">
                      <summary><h3>{p.title}</h3></summary>
                      <p>{p.body}</p>
                    </details>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ── contact ─────────────────────────────────────────── */}
          <section id="contact" className="x-sec x-contact">
            <div className="wrap">
              <Head n="04" label="Next step">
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
