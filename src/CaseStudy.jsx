import { DashboardLayout, PipelineDiagram } from './diagrams.jsx';
import { CASE_STUDIES, CONTACT } from './content.js';

/* A case study lives at #/case/<slug> so it is a link you can send on its own,
   rather than a section someone has to be told to scroll to. */

/* Case studies differ in shape — one is a layout argument, one is a measurement
   argument — so the section headings and the diagram are data, not markup. */
const VISUALS = { dashboard: DashboardLayout, pipeline: PipelineDiagram };

export default function CaseStudy({ slug }) {
  const cs = CASE_STUDIES[slug];
  const Visual = cs && VISUALS[cs.structure?.visual];

  if (!cs) {
    return (
      <main id="main">
        <section className="wrap cs">
          <p className="lbl">404</p>
          <h1 className="cs-title">No case study at that address.</h1>
          <a href="#systems" className="btn" style={{ marginTop: '1.4rem' }}>
            Back to the systems
          </a>
        </section>
      </main>
    );
  }

  return (
    <main id="main">
      <article className="wrap cs">
        <a className="cs-back" href="#systems">&larr; Back to the systems</a>

        {/* ── head ─────────────────────────────────────────────────── */}
        <header className="cs-head">
          <div className="meta">
            {cs.chips.map((c) => (
              <span className={`chip ${c.kind}`} key={c.text}>{c.text}</span>
            ))}
          </div>
          <h1 className="cs-title">{cs.title}</h1>
          <p className="cs-lede">{cs.lede}</p>

          <dl className="cs-meta">
            {cs.meta.map(([k, v]) => (
              <div key={k}>
                <dt className="lbl">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {(cs.liveUrl || cs.githubUrl) && (
            <div className="cta">
              {cs.liveUrl && (
                <a className="btn" href={cs.liveUrl} target="_blank" rel="noopener noreferrer">
                  Open the live demo
                </a>
              )}
              {cs.githubUrl && (
                <a className="btn ghost" href={cs.githubUrl} target="_blank" rel="noopener noreferrer">
                  Read the source
                </a>
              )}
            </div>
          )}
        </header>

        {/* ── brief ────────────────────────────────────────────────── */}
        <section className="cs-sec">
          <p className="lbl">{cs.briefLabel || 'The brief'}</p>
          <h2>{cs.briefTitle || 'What it is for'}</h2>
          {cs.brief.map((p, i) => <p className="cs-body" key={i}>{p}</p>)}
        </section>

        {/* ── structure ────────────────────────────────────────────── */}
        <section className="cs-sec">
          <p className="lbl">{cs.structure.lbl}</p>
          <h2>{cs.structure.h2}</h2>
          <p className="cs-body">{cs.structure.body}</p>

          {Visual && (
            <div className="dgm" style={{ marginTop: '1.4rem' }}>
              <div className="dgm-h">
                <span className="lbl">{cs.structure.diagramLabel}</span>
                <span className="lbl c1">{cs.structure.diagramTag}</span>
              </div>
              <div className="dgm-b scroll">
                <Visual />
              </div>
              <div className="dgm-f">{cs.structure.caption}</div>
            </div>
          )}

          <ol className="order">
            {cs.structure.items.map(([t, d], i) => (
              <li key={t}>
                <span className="n">{i + 1}</span>
                <span><b>{t}</b> — {d}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── decisions ────────────────────────────────────────────── */}
        <section className="cs-sec">
          <p className="lbl">Decisions</p>
          <h2>{cs.decisionsTitle || 'Four calls worth explaining'}</h2>
          <div className="decisions">
            {cs.decisions.map((d) => (
              <div className="decision" key={d.title}>
                <span className="k">{d.k}</span>
                <h3>{d.title}</h3>
                <dl>
                  <dt>Tension</dt><dd>{d.tension}</dd>
                  <dt>What I did</dt><dd className="did">{d.did}</dd>
                  <dt>Why</dt><dd>{d.why}</dd>
                </dl>
              </div>
            ))}
          </div>
        </section>

        {/* ── what broke ───────────────────────────────────────────── */}
        {cs.bugs && (
          <section className="cs-sec">
            <p className="lbl">{cs.bugsLabel || 'What broke'}</p>
            <h2>{cs.bugsTitle || 'Two bugs worth naming'}</h2>
            {cs.bugsBody && <p className="cs-body">{cs.bugsBody}</p>}
            <div className="bugs">
              {cs.bugs.map((b) => (
                <div className="bug" key={b.title}>
                  <h3>{b.title}</h3>
                  <p>{b.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── limits ───────────────────────────────────────────────── */}
        <section className="cs-sec">
          <p className="lbl">Limits</p>
          <h2>{cs.limitsTitle || 'What it deliberately does not do'}</h2>
          <ul className="limits">
            {cs.limits.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </section>

        {/* ── close ────────────────────────────────────────────────── */}
        <div className="cs-close">
          <p className="line">{cs.closing}</p>
          <div className="cta">
            <a className="btn" href={`mailto:${CONTACT.email}?subject=Project%20enquiry`}>
              Start a project
            </a>
            <a className="btn ghost" href="#systems">Back to the systems</a>
          </div>
        </div>
      </article>
    </main>
  );
}
