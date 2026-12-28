import { sections } from '../sceneNavigation'
import { useScrollProgress } from '../hooks/useScrollProgress'
import { contact } from '../data/contact'
import { card } from '../data/card'
import './SiteFooter.css'

export default function SiteFooter() {
  const year = new Date().getFullYear()
  const linkedIn = contact.find((line) => line.role === 'LinkedIn')?.href
    ?? 'https://www.linkedin.com/in/dafandikri/'
  /* The strike is scrubbed from the slate's travel through the viewport. It was
     built on a view() timeline, which is unavailable in enough browsers that the
     board simply rendered shut and never clapped at all. */
  const enterRef = useScrollProgress<HTMLElement>('--enter', 'pass')

  return (
    <footer id="contact" ref={enterRef} className="slate" aria-labelledby="slate-heading">
      <div className="slate__board">
        {/*
          The clapper: two halves of one stick. The arm swings down onto the
          fixed jaw, and both carry the same stripe geometry so the teeth
          interlock when it closes rather than merely overlapping.
        */}
        <div className="slate__clap" aria-hidden="true">
          <div className="slate__arm">
            <span className="slate__teeth" />
          </div>
          <div className="slate__jaw">
            <span className="slate__teeth" />
          </div>
          <span className="slate__hinge" />
        </div>

        <div className="slate__face">
          <div className="slate__head">
            <p className="slate__field">Prod.</p>
            <h2 id="slate-heading" className="slate__production">
              {card.name}
            </h2>
            <p className="slate__field slate__field--right">Date</p>
            <p className="slate__stamp">{year}</p>
          </div>

          <section className="slate__cta" aria-labelledby="slate-cta-heading">
            <p className="slate__field">Next take</p>
            <h3 id="slate-cta-heading">Let’s work together.</h3>
            <a
              className="slate__cta-link"
              href={linkedIn}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Message me on LinkedIn (opens in a new tab)"
            >
              Message me on LinkedIn
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" />
              </svg>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </section>

          <nav className="slate__nav" aria-label="Portfolio sections">
            <p className="slate__field">Scenes</p>
            <ul>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <dl className="slate__rows">
            {contact.map((line) => (
              <div key={line.href} className="slate__row">
                <dt className="slate__field">{line.role}</dt>
                <dd className="slate__value">
                  <a
                    className="slate__link"
                    href={line.href}
                    {...(line.external
                      ? { target: '_blank', rel: 'noreferrer noopener' }
                      : {})}
                  >
                    {line.label}
                    {line.external ? (
                      <svg
                        className="slate__away"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3.2 8.8 8.8 3.2" />
                        <path d="M4.4 3.2h4.4v4.4" />
                      </svg>
                    ) : null}
                    {line.external ? (
                      <span className="visually-hidden"> (opens in a new tab)</span>
                    ) : null}
                  </a>
                </dd>
              </div>
            ))}
          </dl>

          <p className="slate__tail">
            <span className="slate__field">Loc.</span>
            <span>Jakarta, Indonesia</span>
          </p>

          <p className="slate__copyright">
            &copy; {year} {card.name} <span aria-hidden="true">·</span>{' '}
            <a
              href="https://github.com/dafandikri/portfolio-website"
              target="_blank"
              rel="noreferrer noopener"
            >
              Source code
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
