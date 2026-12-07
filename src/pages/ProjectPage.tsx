import { Fragment, useEffect, useRef, useState, type SyntheticEvent } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Carousel, type Slide } from '@/components/gta/Carousel';
import { ScreenHead } from '@/components/gta/ui';
import { lightChipLogos, TechIcon, techLabels } from '@/components/site/tech-icons';
import {
  categories,
  categoryLabel,
  linkLabel,
  parentOf,
  projectList,
  projects as allProjects,
  projectSlug,
  subProjects,
} from '@/data/projects';
import { caseStudies } from '@/data/caseStudies';
import { architectures } from '@/data/architectures';
import { ArchDiagram } from '@/components/gta/ArchDiagram';
import { galleryFor } from '@/data/gallery';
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
  // Opened from a filtered Projects view (?type=work): browse within it.
  const [params] = useSearchParams();
  const type = categories.find((c) => c.id === params.get('type'))?.id;
  const projects = projectList(type);
  const query = type ? `?type=${type}` : '';
  const href = (q: (typeof allProjects)[number]) => `/projects/${projectSlug(q)}${query}`;
  const index = projects.findIndex((p) => projectSlug(p) === slug);
  const p = projects[index];
  const study = (slug && caseStudies[slug]) || {};
  const diagram = slug ? architectures[slug] : undefined;
  const [section, setSection] = useState(0);
  // The cover first, then any screenshots; one slide or fewer needs no carousel.
  const shots: Slide[] = p
    ? [
        ...(p.youtube
          ? []
          : p.video
            ? [{ kind: 'video' as const, src: p.video }]
            : p.image
              ? [{ kind: 'image' as const, src: p.image }]
              : []),
        ...(p.youtube ? [] : galleryFor(projectSlug(p)).map((src) => ({ kind: 'image' as const, src }))),
      ]
    : [];
  const sectionsRef = useRef<HTMLDivElement>(null);
  const self = p ?? allProjects.find((q) => projectSlug(q) === slug);
  const subs = self ? subProjects(self) : [];
  const parent = self && parentOf(self);

  // Wraps around, so every page has a previous and a next.
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  // Only the sections this project has content for; count shows as a badge.
  const sections = [
    { id: 'overview', label: 'Overview', count: 0, show: true },
    { id: 'built', label: 'What I built', count: study.built?.length ?? 0, show: !!study.built?.length },
    {
      id: 'subprojects',
      label: 'Sub-projects',
      count: subs.length,
      show: subs.length > 0,
    },
    { id: 'highlights', label: 'Highlights', count: study.highlights?.length ?? 0, show: !!study.highlights?.length },
    { id: 'outcome', label: 'Outcome', count: study.outcome?.length ?? 0, show: !!study.outcome?.length },
    { id: 'architecture', label: 'Architecture', count: 0, show: !!study.architecture || !!diagram },
  ].filter((s) => s.show);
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
        navigate(`/projects/${projectSlug(e.key === 'ArrowLeft' ? prev : next)}${query}`);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        sfx.play('select');
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setSection((s) => (Math.min(s, sections.length - 1) + step + sections.length) % sections.length);
        // Bring the section list and panel into view if they're below the fold.
        sectionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [p, prev, next, navigate, sections.length, query]);

  // Sub-projects only appear in the Work view, so browse them from there.
  if (!p && parent) return <Navigate to={`/projects/${slug}?type=work`} replace />;
  if (!p) return <Navigate to={`/projects${query}`} replace />;

  const pick = (i: number) => {
    if (i !== section) sfx.play('select');
    setSection(i);
  };

  return (
    <>
      <ScreenHead
        kicker={
          <Link className="back" to={`/projects${query}`}>
            ← {type ? `${categoryLabel(type).replace(/ projects$/i, '')} projects` : 'All projects'}
          </Link>
        }
        title="Case study"
        meta={
          <span className="pp-dots" aria-label={`Project ${index + 1} of ${projects.length}`}>
            {projects.map((q, i) => (
              <Link
                key={q.headline}
                to={href(q)}
                className={i === index ? 'on' : ''}
                aria-label={q.headline}
                aria-current={i === index ? 'page' : undefined}
                data-tip={q.headline}
              >
                <i />
              </Link>
            ))}
            <span className="num">
              {pad(index + 1)} / {pad(projects.length)}
            </span>
          </span>
        }
      />
      <div className="body">
        <div className="pp-top">
          <div
            className={`pp-media ${p.youtube || p.video || p.image ? '' : 'ready empty'} ${shots.length > 1 ? 'ready' : ''}`}
          >
            {shots.length > 1 ? (
              <Carousel slides={shots} name={p.headline} />
            ) : p.youtube ? (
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
            {!p.youtube && !p.video && !p.image && <span className="ph">{p.headline}</span>}
          </div>

          <aside className="slant pp-brief glow-pink">
            <div className="in">
              <div>
                <span className="tag">
                  {p.tag}
                  {!p.tag.toLowerCase().startsWith(categoryLabel(p.category).toLowerCase().slice(0, 4)) && (
                    <em className="cat">{categoryLabel(p.category)}</em>
                  )}
                </span>
                <h1>{p.headline}</h1>
              </div>
              {p.stat && (
                <div className="pp-stat">
                  <b>{p.stat}</b>
                  <small>{p.statLabel}</small>
                </div>
              )}
              {parent && (
                <Link className="pp-parent" to={`/projects/${projectSlug(parent)}?type=work`}>
                  Part of <b>{parent.headline}</b> →
                </Link>
              )}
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

        <div className="pp-sections" ref={sectionsRef}>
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

          <div
            key={current.id}
            id="pp-panel"
            role="tabpanel"
            aria-labelledby={`pp-tab-${current.id}`}
            className="slant pp-panel"
          >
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
              {current.id === 'subprojects' && (
                <ol className="pp-subs">
                  {subs.map((sp, i) => (
                    <li key={sp.headline} style={{ animationDelay: `${0.05 + i * 0.06}s` }}>
                      <span className="idx">{pad(i + 1)}</span>
                      <div>
                        <h3>
                          <Link to={`/projects/${projectSlug(sp)}?type=work`}>{sp.headline} →</Link>
                        </h3>
                        <p>{sp.description}</p>
                        <ul className="pp-tech">
                          {sp.tech.map((name) => (
                            <li key={name}>
                              <span>
                                <span className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}>
                                  <TechIcon name={name} size={18} />
                                </span>
                                {techLabels[name]}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {current.id === 'architecture' && diagram && <ArchDiagram diagram={diagram} project={p.headline} />}
              {current.id === 'architecture' && !diagram && study.architecture && (
                <figure className="pp-arch" aria-label={`${p.headline} architecture`}>
                  <figcaption className="pp-label">Architecture</figcaption>
                  {study.architecture.map((layer, i) => (
                    <Fragment key={layer.label}>
                      {i > 0 && <span className="arrow" aria-hidden="true" />}
                      <div className="layer">
                        <small>{layer.label}</small>
                        <div className="nodes">
                          {layer.nodes.map((n) => (
                            <span key={n}>{n}</span>
                          ))}
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </figure>
              )}
              {!['overview', 'architecture', 'subprojects'].includes(current.id) && (
                <ul className="pp-points">
                  {(current.id === 'built'
                    ? study.built
                    : current.id === 'highlights'
                      ? study.highlights
                      : study.outcome
                  )?.map((t, i) => (
                    <li key={t} style={{ animationDelay: `${0.05 + i * 0.05}s` }}>
                      {rich(t)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <nav className="pp-nav" aria-label="More projects">
          <Link className="slant both next-save prev" to={href(prev)}>
            <div className="in">
              <b className="pink">←</b>
              <span>
                <small>Previous project</small>
                <b>{prev.headline}</b>
              </span>
            </div>
          </Link>
          <Link className="slant next-save" to={href(next)}>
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
