import Extractor from './components/Extractor.jsx';
import { LAB, CONTACT } from './content.js';

/* Lives at #/lab/extract so it is a link that can be sent to a client on its
   own — the same reason the case studies have their own addresses. */

export default function Lab({ slug }) {
  if (slug !== 'extract') {
    return (
      <main id="main">
        <section className="wrap cs">
          <p className="lbl">404</p>
          <h1 className="cs-title">No demo at that address.</h1>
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

        <header className="cs-head">
          <div className="meta">
            <span className="chip on">Applied AI</span>
            <span className="chip live">Live demo</span>
          </div>
          <h1 className="cs-title">{LAB.title}</h1>
          <p className="cs-lede">{LAB.lede}</p>
        </header>

        <section className="cs-sec">
          {LAB.intro.map((p, i) => <p className="cs-body" key={i}>{p}</p>)}
        </section>

        <section className="cs-sec">
          <Extractor />
        </section>

        <section className="cs-sec">
          <p className="lbl">The machinery</p>
          <h2>Four things holding it up</h2>
          <div className="decisions">
            {LAB.guarantees.map(([t, d]) => (
              <div className="decision" key={t}>
                <h3>{t}</h3>
                {/* The h3 already is the term, so there is nothing for a <dt> to
                    hold — a <dl> with a lone <dd> is invalid, not just untidy. */}
                <p className="d">{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cs-sec">
          <p className="lbl">Limits</p>
          <h2>What it does not do</h2>
          <ul className="limits">
            {LAB.limits.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </section>

        <div className="cs-close">
          <p className="line">{LAB.closing}</p>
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
