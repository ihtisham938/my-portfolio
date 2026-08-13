import { useEffect, useState } from 'react';
import { PaymentFlow, MigrationDiagram, PipelineDiagram } from './diagrams.jsx';
import { CONTACT, METRICS, SERVICES, SYSTEMS, PHASES, TX_STATES } from './content.js';
import Chat from './components/Chat.jsx';

const NAV = [
  { id: 'systems', label: 'Systems' },
  { id: 'work', label: 'How I work' },
  { id: 'contact', label: 'Contact' },
];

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

function DiagramFor({ system }) {
  if (system.visual === 'migration') return <MigrationDiagram />;
  if (system.visual === 'pipeline') return <PipelineDiagram />;
  return null;
}

export default function App() {
  const active = useActiveSection(NAV.map((n) => n.id));

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className="nav">
        <div className="wrap">
          <span className="brand">
            ihtisham<b>.</b>ali
          </span>
          <nav aria-label="Sections">
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className={active === n.id ? 'on' : undefined}>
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
        </div>
      </header>

      <main id="main">
        {/* ── hero ─────────────────────────────────────────────────── */}
        <section className="hero">
          <div className="wrap">
            <div className="grid">
              <div>
                <p className="lbl">Payments · Integration · Real-time</p>
                <h1>
                  Systems that move money,
                  <br />
                  and never <span>lose it</span>.
                </h1>
                <p className="lede">
                  I build the payment and integration plumbing behind hospitality businesses.{' '}
                  <b>Four gateways behind one interface</b>, reconciliation your finance team
                  actually trusts, and retry logic so no transaction ever sits in limbo.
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
                  <span className="lbl">Payment flow · one of four gateways</span>
                  <span className="lbl c1">live</span>
                </div>
                <div className="dgm-b scroll">
                  <PaymentFlow />
                </div>
                <div className="dgm-f">
                  Gateways sit behind one internal interface — adding a fifth is a client
                  implementation, not a rewrite.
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

        {/* ── services ─────────────────────────────────────────────── */}
        <section>
          <div className="wrap">
            <div className="sec-h">
              <h2>What I get hired for</h2>
              <p>
                Three kinds of work, all of it load-bearing. If it breaks, someone&rsquo;s money
                or someone&rsquo;s guest is affected — that&rsquo;s the bar I build to.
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
                  </div>

                  {s.visual === 'states' ? (
                    <div>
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
                  ) : (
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
                  )}
                </div>
              </article>
            ))}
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
                  <h4>{p.title}</h4>
                  <p>{p.body}</p>
                </div>
              ))}
            </div>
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
                  If it involves payments, a vendor integration, or a system that has to stay
                  consistent under load, it&rsquo;s probably work I&rsquo;ve already done a
                  version of. A first call is thirty minutes and costs nothing.
                </p>
              </div>

              <div className="mailbox">
                <div className="row">
                  <span>Email</span>
                  <span>{CONTACT.email}</span>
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
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>ihtisham.ali — payments &amp; integration engineering</span>
          <span>
            <a href={CONTACT.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            {' · '}
            <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </span>
        </div>
      </footer>

      <Chat />
    </>
  );
}
