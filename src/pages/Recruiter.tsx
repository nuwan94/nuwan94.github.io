import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Printer } from 'lucide-react';
import { MailIcon, WhatsAppIcon } from '@/components/site/icons';
import { lightChipLogos, TechIcon, techLabels } from '@/components/site/tech-icons';
import { contactLinks, cvRequest, isExternal } from '@/data/links';
import { hireFacts, hireStack } from '@/data/hire';
import { duration, employers, period, school, tenure } from '@/data/profile';
import { projects, projectSlug } from '@/data/projects';
import { track } from '@/lib/track';
import { OPEN_AI } from '@/components/gta/AiPopup';
import { BookCallButton } from '@/components/gta/BookCall';
import { HoursInCommon } from '@/components/gta/HoursInCommon';
import { WorkPassButton } from '@/components/gta/WorkPassButton';

const featured = ['Cut+Dry', 'SWMS Modernization', 'Thalkote Villas'];

// A scannable one-page summary: what I'm after, where I've worked and what
// I've shipped. Plain on purpose, and it prints cleanly.
export function Recruiter() {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Recruiter summary — Nuwan Alawatta';
    track('recruiter-view');
    window.scrollTo(0, 0);
    return () => {
      document.title = previous;
    };
  }, []);

  const picks = featured.map((h) => projects.find((p) => p.headline === h)).filter((p) => p !== undefined);

  return (
    <main className="rc">
      <header className="rc-head">
        <div>
          <span className="rc-kicker">Recruiter summary</span>
          <h1>Nuwan Alawatta</h1>
          <p>Full-Stack Software Engineer · Java, Spring Boot, React · Remote from Sri Lanka</p>
        </div>
        <div className="rc-actions">
          <a className="rc-btn primary" href={cvRequest.email} onClick={() => track('cv-request', { by: 'email' })}>
            <MailIcon width={16} height={16} /> Request CV
          </a>
          <a
            className="rc-btn"
            href={cvRequest.whatsapp}
            target="_blank"
            rel="noreferrer"
            onClick={() => track('cv-request', { by: 'whatsapp' })}
          >
            <WhatsAppIcon width={16} height={16} /> Request on WhatsApp
          </a>
          <BookCallButton className="rc-btn">
            <CalendarDays width={16} height={16} /> Book a call
          </BookCallButton>
          <button type="button" className="rc-btn" onClick={() => window.print()}>
            <Printer width={16} height={16} /> Print
          </button>
        </div>
      </header>

      <div className="rc-grid">
        <section className="rc-card">
          <h2>What I'm after</h2>
          <dl className="rc-facts">
            {hireFacts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="rc-stack">
            {hireStack.map((name) => (
              <span key={name} className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}>
                <TechIcon name={name} size={18} />
                {techLabels[name]}
              </span>
            ))}
          </div>
          <HoursInCommon />
          <p className="rc-more">
            <WorkPassButton className="rc-linkbtn">
              Hiring in Singapore? Check work pass eligibility →
            </WorkPassButton>
          </p>
        </section>

        <section className="rc-card">
          <h2>Where I've worked</h2>
          <ul className="rc-jobs">
            {employers.slice(0, 4).map((e) => {
              const t = tenure(e);
              return (
                <li key={e.company}>
                  <b>{e.company}</b>
                  <span>{e.roles[0].role}</span>
                  <small>
                    {period(t.start, t.end)} · {duration(t.start, t.end)}
                  </small>
                </li>
              );
            })}
          </ul>
          <p className="rc-more">
            <Link to="/experience">Full history and career map →</Link>
          </p>
          <p className="rc-more">
            <button type="button" className="rc-linkbtn" onClick={() => window.dispatchEvent(new Event(OPEN_AI))}>
              How I work with AI agents →
            </button>
          </p>
        </section>

        <section className="rc-card wide">
          <h2>Selected projects</h2>
          <ul className="rc-projects">
            {picks.map((p) => (
              <li key={p.headline}>
                <Link to={`/projects/${projectSlug(p)}`}>
                  <b>{p.headline}</b>
                  <span>{p.tag}</span>
                  {p.stat && (
                    <em>
                      {p.stat}
                      {p.statLabel ? ` ${p.statLabel}` : ''}
                    </em>
                  )}
                  <span className="rc-tech">
                    {p.tech.slice(0, 5).map((n) => (
                      <TechIcon key={n} name={n} size={16} />
                    ))}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="rc-card">
          <h2>Education</h2>
          <p className="rc-edu">
            <b>B.Sc. (Hons) Software Engineering, First Class</b>
            <span>University of Kelaniya · Mar 2017 – Apr 2021</span>
          </p>
          <p className="rc-more">Earlier: {school.name}, Grade 5 scholarship (top 200 nationally).</p>
        </section>

        <section className="rc-card">
          <h2>Get in touch</h2>
          <ul className="rc-contact">
            {contactLinks.map(({ label, href, display, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={isExternal(href) ? '_blank' : undefined}
                  rel={isExternal(href) ? 'noreferrer' : undefined}
                >
                  <Icon width={16} height={16} />
                  <b>{label}</b>
                  <span>{display}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="rc-foot">
        <Link to="/">← Back to the full site</Link>
      </footer>
    </main>
  );
}
