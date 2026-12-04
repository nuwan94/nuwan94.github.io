import { useEffect, type SyntheticEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ScreenHead } from '@/components/gta/ui';
import { TechIcon, techLabels } from '@/components/site/tech-icons';
import { projects, projectSlug, linkLabel } from '@/data/projects';

const ready = (e: SyntheticEvent<HTMLElement>) => e.currentTarget.parentElement?.classList.add('ready');

export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => projectSlug(p) === slug);
  const p = projects[index];

  useEffect(() => {
    if (!p) return;
    const previous = document.title;
    document.title = `${p.headline} — Nuwan Alawatta`;
    return () => {
      document.title = previous;
    };
  }, [p]);

  if (!p) return <Navigate to="/projects" replace />;

  // Wraps around, so every project page has a "next" to keep browsing.
  const next = projects[(index + 1) % projects.length];

  return (
    <>
      <ScreenHead
        kicker={
          <Link className="back" to="/projects">
            ← All projects
          </Link>
        }
        title="Case study"
        meta={`${index + 1} of ${projects.length}`}
      />
        <div className="body">
          <header className="pp-head">
            <div>
              <span className="tag">{p.tag}</span>
              <h1>{p.headline}</h1>
            </div>
            <div className="pp-stat">
              <b>{p.stat}</b>
              <small>{p.statLabel}</small>
            </div>
          </header>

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

          <div className="pp-grid">
            <section>
              <h2 className="cyan">Overview</h2>
              <p>{p.description}</p>
            </section>
            <aside className="pp-side">
              <div>
                <h2 className="pink">Tech stack</h2>
                <div className="tags">
                  {p.tech.map((name) => (
                    <span key={name}>
                      <TechIcon name={name} size={15} />
                      {techLabels[name]}
                    </span>
                  ))}
                </div>
              </div>
              {p.link && (
                <a className="bigbtn" href={p.link} target="_blank" rel="noreferrer">
                  <b>{linkLabel(p.link)} ↗</b>
                </a>
              )}
            </aside>
          </div>

          <Link className="slant next-save" to={`/projects/${projectSlug(next)}`}>
            <div className="in">
              <span>
                <small>Next project</small>
                <b>{next.headline}</b>
              </span>
              <b className="pink">→</b>
            </div>
          </Link>
        </div>
    </>
  );
}
