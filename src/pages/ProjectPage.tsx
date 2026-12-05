import { Fragment, useEffect, useState, type SyntheticEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ScreenHead } from '@/components/gta/ui';
import { lightChipLogos, TechIcon, techLabels } from '@/components/site/tech-icons';
import { projects, projectSlug, linkLabel } from '@/data/projects';
import { caseStudies } from '@/data/caseStudies';
import { areaFor, areaSlug } from '@/data/profile';
import { sfx } from '@/lib/sfx';

const ready = (e: SyntheticEvent<HTMLElement>) => e.currentTarget.parentElement?.classList.add('ready');

// "**Lead:** rest" -> <b>Lead:</b> rest
const rich = (text: string) =>
  text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>));

const pad = (n: number) => String(n).padStart(2, '0');

export function ProjectPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const index = projects.findIndex((p) => projectSlug(p) === slug);
  const p = projects[index];
  const study = (slug && caseStudies[slug]) || {};
  const [section, setSection] = useState(0);

  // Wraps around, so every page has a previous and a next.
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const sections = [
    { id: 'overview', label: 'Overview', count: 0 },
    { id: 'built', label: 'What I built', count: study.built?.length ?? 0 },
    { id: 'highlights', label: 'Highlights', count: study.highlights?.length ?? 0 },
    { id: 'outcome', label: 'Outcome', count: study.outcome?.length ?? 0 },
  ].filter((s) => s.id === 'overview' || s.count > 0);
  const current = sections[Math.min(section, sections.length - 1)];

  useEffect(() => {
    if (!p) return;
    const previous = document.title;
    document.title = `${p.headline} — Nuwan Alawatta`;
    return () => {
      document.title = previous;
    };
  }, [p]);

  // ↑/↓ move between sections, ←/→ flip to the previous or next project.
  useEffect(() => {
    if (!p) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, iframe')) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        sfx.play('whoosh');
        navigate(`/projects/${projectSlug(e.key === 'ArrowLeft' ? prev : next)}`);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        sfx.play('select');
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setSection((s) => (Math.min(s, sections.length - 1) + step + sections.length) % sections.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p, prev, next, navigate, sections.length]);

  if (!p) return <Navigate to="/projects" replace />;

  const pick = (i: number) => {
    if (i !== section) sfx.play('select');
    setSection(i);
  };

  return (
    <>
      <ScreenHead
        kicker={
          <Link className="back" to="/projects">
            ← All projects
          </Link>
        }
        title="Case study"
        meta={
          <span className="pp-dots" aria-label={`Project ${index + 1} of ${projects.length}`}>
            {projects.map((q, i) => (
              <Link
                key={q.headline}
                to={`/projects/${projectSlug(q)}`}
                className={i === index ? 'on' : ''}
                aria-label={q.headline}
                aria-current={i === index ? 'page' : undefined}
                title={q.headline}
              />
            ))}
            <span className="num">
              {pad(index + 1)} / {pad(projects.length)}
            </span>
          </span>
        }
      />
      <div className="body">
        <div className="pp-top">
          <div className="pp-media">
            {p.youtube ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${p.youtube}`}
                title={`${p.headline} walkthrough`}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={ready}
              />
            ) : p.video ? (
              <video src={p.video} autoPlay muted loop playsInline onLoadedData={ready} />
            ) : (
              p.image && <img src={p.image} alt={`${p.headline} preview`} onLoad={ready} />
            )}
          </div>

          <aside className="slant pp-brief glow-pink">
            <div className="in">
              <div>
                <span className="tag">{p.tag}</span>
                <h1>{p.headline}</h1>
              </div>
              <div className="pp-stat">
                <b>{p.stat}</b>
                <small>{p.statLabel}</small>
              </div>
              {(study.role || study.period) && (
                <dl className="pp-facts">
                  {study.role && (
                    <div>
                      <dt>Role</dt>
                      <dd>{study.role}</dd>
                    </div>
                  )}
                  {study.period && (
                    <div>
                      <dt>When</dt>
                      <dd>{study.period}</dd>
                    </div>
                  )}
                </dl>
              )}
              <div>
                <h2 className="pp-label">Built with</h2>
                <ul className="pp-tech">
                  {p.tech.map((name) => {
                    const area = areaFor(techLabels[name]);
                    const tile = (
                      <>
                        <span className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}>
                          <TechIcon name={name} size={20} />
                        </span>
                        {techLabels[name]}
                      </>
                    );
                    return (
                      <li key={name}>
                        {area ? (
                          <Link to={`/skills?area=${areaSlug(area.title)}`} title={`See ${area.title} skills`}>
                            {tile}
                          </Link>
                        ) : (
                          <span>{tile}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              {p.link && (
                <a className="bigbtn" href={p.link} target="_blank" rel="noreferrer">
                  <b>{linkLabel(p.link)} ↗</b>
                </a>
              )}
            </div>
          </aside>
        </div>

        <div className="pp-sections">
          <div className="pp-list" role="tablist" aria-label="Case study sections" aria-orientation="vertical">
            {sections.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                id={`pp-tab-${s.id}`}
                aria-selected={s === current}
                aria-controls="pp-panel"
                tabIndex={s === current ? 0 : -1}
                className={`menu-row ${s === current ? 'active' : ''}`}
                data-sfx="none"
                onClick={() => pick(i)}
              >
                <span className="idx">{pad(i + 1)}</span>
                <span className="name">
                  <b>{s.label}</b>
                </span>
                {s.count > 0 && <span className="count">{s.count}</span>}
              </button>
            ))}
            <p className="skill-hint">
              <kbd>↑</kbd>
              <kbd>↓</kbd> sections · <kbd>←</kbd>
              <kbd>→</kbd> projects
            </p>
          </div>

          <div key={current.id} id="pp-panel" role="tabpanel" aria-labelledby={`pp-tab-${current.id}`} className="slant pp-panel">
            <div className="in">
              <h2 className="pp-label">{current.label}</h2>
              {current.id === 'overview' && (
                <>
                  <p className="lead">{study.overview ?? p.description}</p>
                  {study.roleNote && (
                    <>
                      <h3>My role</h3>
                      <p>{study.roleNote}</p>
                    </>
                  )}
                </>
              )}
              {current.id !== 'overview' && (
                <ul className="pp-points">
                  {(current.id === 'built' ? study.built : current.id === 'highlights' ? study.highlights : study.outcome)?.map(
                    (t, i) => (
                      <li key={t} style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                        {rich(t)}
                      </li>
                    ),
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>

        <nav className="pp-nav" aria-label="More projects">
          <Link className="slant both next-save prev" to={`/projects/${projectSlug(prev)}`}>
            <div className="in">
              <b className="pink">←</b>
              <span>
                <small>Previous project</small>
                <b>{prev.headline}</b>
              </span>
            </div>
          </Link>
          <Link className="slant next-save" to={`/projects/${projectSlug(next)}`}>
            <div className="in">
              <span>
                <small>Next project</small>
                <b>{next.headline}</b>
              </span>
              <b className="pink">→</b>
            </div>
          </Link>
        </nav>
      </div>
    </>
  );
}
