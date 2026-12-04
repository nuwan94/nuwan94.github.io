import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { art } from '@/data/art';
import { duration, employers, journey, period, recommendations, roleCount, tenure } from '@/data/profile';
import { projects, projectSlug, linkLabel, type Project } from '@/data/projects';
import { contactLinks, isExternal } from '@/data/links';
import { ScreenHead } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

// Stops the loading shimmer behind a thumbnail once its media has painted.
const ready = (e: SyntheticEvent<HTMLElement>) => e.currentTarget.parentElement?.classList.add('ready');

export function Experience() {
  const banner = art('scene-experience');
  return (
    <>
      <ScreenHead
        kicker="Where I've worked"
        title="Experience"
        meta={`${roleCount} roles since ${employers.at(-1)!.roles.at(-1)!.start.slice(0, 4)}`}
      />
      <div className="body">
        {banner && <img className="banner" src={banner} alt="" />}
        <div className="missions">
          {employers.map((e, i) => {
            const t = tenure(e);
            return (
              <div key={e.company} className="slant mission">
                <div className="in">
                  <div className="num">{pad(employers.length - i)}</div>
                  <div>
                    <h3 className={i % 2 ? 'cyan' : 'pink'}>{e.company}</h3>
                    <div className="co">{e.location}</div>
                    <p className="about">{e.about}</p>
                    <ol className={`steps ${e.roles.length > 1 ? 'multi' : ''}`}>
                      {e.roles.map((r) => (
                        <li key={r.start} className="step">
                          <div className="step-head">
                            <h4>{r.role}</h4>
                            {!r.end && <span className="badge live">Current</span>}
                            <span className="when">
                              {period(r.start, r.end)} · {duration(r.start, r.end)}
                            </span>
                          </div>
                          {r.bullets.length > 0 && (
                            <ul className="bullets">
                              {r.bullets.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="status">
                    <div className="dur">{duration(t.start, t.end)}</div>
                    <div className="when">{period(t.start, t.end)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <section className="recs" aria-labelledby="recs-title">
          <h3 id="recs-title" className="cyan">
            What teammates say
          </h3>
          <div className="recs-grid">
            {recommendations.map((r) => (
              <figure key={r.name} className="slant rec">
                <div className="in">
                  <blockquote>{r.quote}</blockquote>
                  <figcaption>
                    <b>{r.name}</b>
                    <small>
                      {r.role} · {r.relation}
                    </small>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
          <a
            className="recs-more"
            href="https://www.linkedin.com/in/nsa94/details/recommendations/"
            target="_blank"
            rel="noreferrer"
          >
            Read them in full on LinkedIn →
          </a>
        </section>
      </div>
    </>
  );
}

export function Education() {
  const scene = art('scene-education');
  return (
    <>
      <ScreenHead kicker="Background" title="Education" meta="2017 – 2021" />
      <div className="body edu">
        <div className="story">
          {scene && <img className="scene" src={scene} alt="" />}
          <h3 className="cyan">How I got here</h3>
          <p>
            Long before it was a career it was a hobby I couldn't put down. A software engineering degree gave it
            structure, and the years since have made it a job I love.
          </p>
          <ul className="checkpoints">
            {journey.map(({ title, sub }) => (
              <li key={title}>
                <b>{title}</b>
                <small>{sub}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="slant degree">
          <div className="in">
            <span className="badge done" style={{ alignSelf: 'flex-start' }}>
              Completed
            </span>
            <h3>B.Sc. (Hons) Software Engineering</h3>
            <div className="co">University of Kelaniya · Mar 2017 – Apr 2021</div>
            <div className="hexrow">
              <div className="hex">
                <div>
                  <small>CGPA</small>
                  <span>3.74</span>
                  <small>of 4.00</small>
                </div>
              </div>
              <div className="hex">
                <div>
                  <small>Honours</small>
                  <b className="pink">First Class</b>
                </div>
              </div>
              <div className="hex">
                <div>
                  <small>Research</small>
                  <b className="cyan">ML</b>
                </div>
              </div>
            </div>
            <ul className="bullets">
              <li>
                Final-year research: an experience-based developer recommendation system that uses machine learning to
                suggest team compositions.
              </li>
              <li>IEEE volunteer: co-led the design team for SLSYW Congress 2019.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}

function ProjectCard({ p, n }: { p: Project; n: number }) {
  const to = `/projects/${projectSlug(p)}`;
  return (
    <article className="save">
      <Link className="cover" to={to} aria-label={`Open ${p.headline}`} />
      <div className="shot">
        {p.video ? (
          <video src={p.video} muted loop playsInline autoPlay preload="metadata" onLoadedData={ready} />
        ) : (
          p.image && <img src={p.image} alt="" loading="lazy" onLoad={ready} />
        )}
        <span className="slot">{pad(n)}</span>
        {!p.image && <span className="stat">{p.stat}</span>}
      </div>
      <div className="meta">
        <span className="tag">{p.tag}</span>
        <h3>{p.headline}</h3>
        <p>{p.description}</p>
        <div className="go">
          <Link to={to}>View project →</Link>
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer">
              {linkLabel(p.link)} ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <>
      <ScreenHead kicker="Things I've built" title="Projects" meta={`${projects.length} projects`} />
      <div className="body saves">
        {projects.map((p, i) => (
          <ProjectCard key={p.headline} p={p} n={i + 1} />
        ))}
      </div>
    </>
  );
}

export function Contact() {
  // Until the Singapore scene is generated, the city panorama stands in.
  const scene = art('scene-singapore') ?? art('city-bg');
  return (
    <>
      <ScreenHead kicker="Get in touch" title="Contact" />
      <div className="contact-body">
        {scene && <img className="scene" src={scene} alt="" />}
        <div className="next">
          <span className="badge live" style={{ alignSelf: 'flex-start' }}>
            Now hiring?
          </span>
          <p>
            I'm looking for a full-time Full-Stack or Backend role in Singapore. Five years of enterprise Java, Spring
            Boot and React, and a habit of shipping side projects.
          </p>
          <div className="links">
            {[...contactLinks].reverse().map(({ label, href, display, Icon }) => (
              <a
                key={label}
                className="slant"
                href={href}
                target={isExternal(href) ? '_blank' : undefined}
                rel={isExternal(href) ? 'noreferrer' : undefined}
              >
                <div className="in">
                  <Icon width={18} height={18} />
                  {label}
                  <span>{display}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
