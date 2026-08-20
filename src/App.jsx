import { useEffect, useState } from 'react';
import { SystemMap, PaymentFlow, MigrationDiagram, PipelineDiagram } from './diagrams.jsx';
import {
  CONTACT, METRICS, STACK, SERVICES, SYSTEMS, MORE_SYSTEMS, CATCH_ALL, PHASES, TX_STATES,
  AI_PROOF, OUTCOMES,
  SHOWCASE,
} from './content.js';
import Chat from './components/Chat.jsx';
import Lab from './Lab.jsx';
import { Analytics } from '@vercel/analytics/react';
import CaseStudy from './CaseStudy.jsx';

const NAV = [
  { id: 'systems', label: 'Systems' },
  { id: 'lab', label: 'AI demo', href: '#/lab/extract' },
  { id: 'work', label: 'How I work' },
  { id: 'contact', label: 'Contact' },
];

/* Hoisted: passing a fresh array into useActiveSection on every render tore the
   IntersectionObserver down and rebuilt it every render. */
const NAV_IDS = NAV.map((n) => n.id);

/* Marks the nav link for whichever section is currently in view. */
function useActiveSection(ids) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.25, 0.5] }
    );

    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [ids]);

  return active;
}

/* Hash routing, so a case study is a link you can send rather than a section
   someone has to be told to scroll to. The nav keeps working from a case study
   page for free: #systems stops matching the case pattern, so the marketing
   page comes back and the effect below scrolls to the section once it exists. */
function useHashRoute() {
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return hash;
}

function DiagramFor({ system }) {
  if (system.visual === 'payments') return <PaymentFlow />;
  if (system.visual === 'migration') return <MigrationDiagram />;
  if (system.visual === 'pipeline') return <PipelineDiagram />;
  return null;
}

export default function App() {
  const active = useActiveSection(NAV_IDS);
  const hash = useHashRoute();
  const caseSlug = (/^#\/case\/([\w-]+)$/.exec(hash) || [])[1];
  const labSlug = (/^#\/lab\/([\w-]+)$/.exec(hash) || [])[1];
  const isLab = Boolean(labSlug);
  const [menuOpen, setMenuOpen] = useState(false);

  // Runs after render, so the section exists by the time we look for it — the
  // browser's own jump fires before React has mounted the marketing page.
  useEffect(() => {
    if (caseSlug || isLab) { window.scrollTo(0, 0); return; }
    const id = hash.slice(1);
    if (!id) return;
    document.getElementById(id)?.scrollIntoView();
  }, [hash, caseSlug, isLab]);

  /* The mobile menu is a disclosure, so it has to close the way one does: on
     navigation, and on Escape. */
  useEffect(() => { setMenuOpen(false); }, [hash]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="nav">
        <div className="wrap">
          <span className="brand">
            ihtisham<b>.</b>ali
          </span>
          <nav aria-label="Sections">
            <ul id="nav-list" className={menuOpen ? 'open' : undefined}>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={n.href || `#${n.id}`}
                    className={active === n.id ? 'on' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <span className="pill">
            <i />
            {CONTACT.availability}
          </span>
          <button
            type="button"
            className="navtoggle"
            aria-expanded={menuOpen}
            aria-controls="nav-list"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      {isLab ? <Lab slug={labSlug} /> : caseSlug ? <CaseStudy slug={caseSlug} /> : (
      <main id="main">
        {/* ── hero ─────────────────────────────────────────────────── */}
        <section className="hero">
          <div className="wrap">
            <div className="grid">
              <div>
                <p className="lbl">Full-stack · .NET · Next.js · Azure · Applied AI</p>
                <h1>
                  Software that holds up
                  <br />
                  when the business <span>runs on it</span>.
                </h1>
                <p className="lede">
                  I&rsquo;m a full-stack engineer — <b>.NET on the back, Next.js and React on
                  the front</b> — building web apps, internal tools, the integrations between
                  systems that were never meant to talk, and the automation and AI that takes
                  the manual work out of them. All of it load-bearing: real users on it, real
                  money through it, and no quiet failures.
                </p>
                <div className="cta">
                  <a href="#contact" className="btn">Start a project</a>
                  <a href="#systems" className="btn ghost">See the systems</a>
                </div>
                <div className="statusline">
                  <span>STATUS: <b>available</b></span>
                  <span>BASED: <b>{CONTACT.based}</b></span>
                  <span>ENGAGEMENTS: <b>{CONTACT.engagements.toLowerCase()}</b></span>
                </div>
              </div>

              <div className="dgm">
                <div className="dgm-h">
                  <span className="lbl">System map · the shape most of this work takes</span>
                  <span className="lbl c1">any domain</span>
                </div>
                <div className="dgm-b scroll">
                  <SystemMap />
                </div>
                <div className="dgm-f">
                  Different industries, same skeleton — an interface, an API that owns the
                  rules, integrations behind one contract, and jobs that clean up after
                  everything.
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── metrics ──────────────────────────────────────────────── */}
        <div className="wrap">
          <div className="tiles">
            {METRICS.map((m) => (
              <div className="tile" key={m.label}>
                <span className="lbl">{m.label}</span>
                <span className={`fig num ${m.tone}`}>{m.figure}</span>
                <span className="sub">{m.sub}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── stack ────────────────────────────────────────────────── */}
        <div className="wrap">
          <div className="stackband">
            {STACK.map((g) => (
              <div className="stackcol" key={g.label}>
                <span className="lbl" style={{ color: g.accent }}>{g.label}</span>
                <ul>
                  {g.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ── services ─────────────────────────────────────────────── */}
        <section>
          <div className="wrap">
            <div className="sec-h">
              <h2>Problems I get hired to solve</h2>
              <p>
                I build whole systems, not one layer of them. All of this is load-bearing work
                — if it breaks, someone&rsquo;s money or someone&rsquo;s customer is affected.
                That&rsquo;s the bar I build to.
              </p>
            </div>
            <div className="svcs">
              {SERVICES.map((s) => (
                <div className="svc" key={s.title}>
                  <div className="bar">
                    <i style={{ background: s.accent, width: s.width }} />
                  </div>
                  <p className="lbl">{s.tag}</p>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <ul>
                    {s.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── systems ──────────────────────────────────────────────── */}
        <section id="systems" className="rule">
          <div className="wrap">
            <div className="sec-h">
              <h2>Systems I&rsquo;ve built</h2>
              <p>
                Client-owned code, so these describe architecture and scope only — no client
                name, no proprietary detail. The diagrams are the point.
              </p>
            </div>

            {SYSTEMS.map((s) => (
              <article className="sys" key={s.id}>
                <div className="sys-top">
                  <div>
                    <div className="meta">
                      {s.chips.map((c) => (
                        <span className={`chip ${c.kind}`} key={c.text}>
                          {c.text}
                        </span>
                      ))}
                    </div>
                    <h3>{s.title}</h3>
                    <p className="desc">{s.desc}</p>
                    <p className="stack">{s.stack}</p>
                    {s.caseSlug && (
                      <a className="cs-link" href={`#/case/${s.caseSlug}`}>
                        Read how the model got chosen &rarr;
                      </a>
                    )}
                  </div>

                  <div className="dgm">
                    <div className="dgm-h">
                      <span className="lbl">{s.diagramLabel}</span>
                      <span className={`lbl ${s.diagramTag.tone}`}>{s.diagramTag.text}</span>
                    </div>
                    <div className="dgm-b scroll">
                      <DiagramFor system={s} />
                    </div>
                    <div className="dgm-f">{s.caption}</div>
                  </div>
                </div>

                {/* The payment lifecycle is the detail that earns the payments
                    claim, so it sits under that card rather than in the hero. */}
                {s.states && (
                  <div className="sys-states">
                    <p className="lbl" style={{ marginBottom: '.7rem' }}>
                      Transaction lifecycle · every state is owned
                    </p>
                    <div className="states">
                      {TX_STATES.map((st) => (
                        <div className="state" key={st.name}>
                          <span className="d" style={{ background: st.dot }} />
                          <span className="n">{st.name}</span>
                          <span className={`v ${st.tone}`}>{st.value}</span>
                        </div>
                      ))}
                    </div>
                    <p className="desc" style={{ fontSize: '.82rem' }}>
                      {s.note}
                    </p>
                  </div>
                )}
              </article>
            ))}

            <p className="lbl" style={{ margin: '2.2rem 0 1rem' }}>
              Also built &amp; running
            </p>
            <div className="more">
              {MORE_SYSTEMS.map((m) => (
                <article className="more-card" key={m.title}>
                  <span className="chip on">{m.tag}</span>
                  <h3>{m.title}</h3>
                  <p>{m.desc}</p>
                  <p className="stack">{m.stack}</p>
                </article>
              ))}
            </div>

            {/* The AI feature a visitor can inspect for themselves. Sits with the
                built work, not in a "technologies" list, because that's what it is. */}
            <div className="showcase aiproof">
              <div>
                <p className="lbl">{AI_PROOF.label}</p>
                <h3>{AI_PROOF.title}</h3>
                <p className="body">{AI_PROOF.body}</p>
                <p className="stack">{AI_PROOF.stack}</p>
                <div className="cta" style={{ marginTop: '1.2rem' }}>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-chat'))}
                  >
                    Ask it something
                  </button>
                  <a className="btn ghost" href="#/lab/extract">
                    Try the extraction demo
                  </a>
                </div>
              </div>
              <ul>
                {AI_PROOF.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>

            {/* The one piece of work that can be shown rather than described —
                so it sits directly under the ones that can't. */}
            <div className="showcase">
              <div>
                <p className="lbl">{SHOWCASE.label}</p>
                <h3>{SHOWCASE.title}</h3>
                <p className="body">{SHOWCASE.body}</p>
                <p className="stack">{SHOWCASE.stack}</p>
                <div className="cta" style={{ marginTop: '1.2rem' }}>
                  <a href={`#/case/${SHOWCASE.slug}`} className="btn">Read the case study</a>
                </div>
              </div>
              <ul>
                {SHOWCASE.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </div>

            {/* the general case, stated after the specific proof */}
            <div className="catchall" style={{ marginTop: '1.15rem' }}>
              <div>
                <p className="lbl">Anything else</p>
                <h3>{CATCH_ALL.heading}</h3>
                <p className="body">{CATCH_ALL.body}</p>
                <p className="line">{CATCH_ALL.line}</p>
                <a href="#contact" className="btn" style={{ marginTop: '1.2rem' }}>
                  Describe your problem
                </a>
              </div>
              <ul className="examples">
                {CATCH_ALL.examples.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── how I work ───────────────────────────────────────────── */}
        <section id="work" className="rule">
          <div className="wrap">
            <div className="sec-h">
              <h2>How an engagement runs</h2>
              <p>
                Three phases, in this order, every time. The first one is where most
                integration projects are won or lost.
              </p>
            </div>
            <div className="steps">
              {PHASES.map((p) => (
                <div className="step" key={p.key}>
                  <span className="k">{p.key}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── outcomes ─────────────────────────────────────────────── */}
        {/* Stands in for testimonials until there are real ones. Every line here
            restates work described above rather than adding a new claim. */}
        <section className="rule">
          <div className="wrap">
            <div className="sec-h">
              <h2>{OUTCOMES.heading}</h2>
              <p>{OUTCOMES.body}</p>
            </div>
            <ul className="outcomes">
              {OUTCOMES.lines.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
        </section>

        {/* ── contact ──────────────────────────────────────────────── */}
        <section id="contact" className="contact">
          <div className="wrap">
            <div className="inner">
              <div>
                <p className="lbl">Next step</p>
                <h2>
                  Tell me what&rsquo;s <span>breaking</span>, or what you need built.
                </h2>
                <p>
                  A web app, an internal tool, an integration between systems that
                  don&rsquo;t agree, automation over work someone is doing by hand — if it
                  has to stay correct under load, it&rsquo;s probably work I&rsquo;ve already
                  done a version of. A first call is thirty minutes and costs nothing.
                </p>
              </div>

              <div className="mailbox">
                <div className="row">
                  <span>Email</span>
                  <span>{CONTACT.email}</span>
                </div>
                <div className="row">
                  <span>WhatsApp</span>
                  <a
                    className="wa"
                    href={CONTACT.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Message me →
                  </a>
                </div>
                <div className="row">
                  <span>Response</span>
                  <span>{CONTACT.response}</span>
                </div>
                <div className="row">
                  <span>Availability</span>
                  <span className="ok">{CONTACT.availability}</span>
                </div>
                <div className="row">
                  <span>Engagements</span>
                  <span>{CONTACT.engagements}</span>
                </div>
                <a
                  className="btn"
                  href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}
                >
                  Start the conversation
                </a>
                <a
                  className="btn wa-btn"
                  href={CONTACT.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Or message on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      )}

      <footer>
        <div className="wrap">
          <span>ihtisham.ali — software that holds up in production</span>
          <span>
            <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            {' · '}
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            {' · '}
            <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">CV</a>
          </span>
        </div>
      </footer>

      <Chat />
      <Analytics />
    </>
  );
}
