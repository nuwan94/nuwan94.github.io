import { useState, type SyntheticEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { art } from '@/data/art';
import spotQwiklabs from '@/assets/spotlight-qwiklabs.webp';
import spotAzure from '@/assets/spotlight-azure.webp';
import {
  degreeAreas,
  degreeRoles,
  duration,
  employers,
  journey,
  learning,
  period,
  recommendations,
  roleCount,
  school,
  spotlight,
  tenure,
} from '@/data/profile';
import {
  categories,
  projectList,
  projectSlug,
  linkLabel,
  subProjects,
  type Project,
  type ProjectCategory,
} from '@/data/projects';
import { lightChipLogos, TechIcon, techLabels } from '@/components/site/tech-icons';

import { contactLinks, isExternal } from '@/data/links';
import { hireFacts, hireStack } from '@/data/hire';
import { ScreenHead } from './ui';
import { ReplyNote } from './MyClock';
import { FitCheck } from './FitCheck';
import { track } from '@/lib/track';
import { CareerMap } from './CareerMap';
import { ExperienceAsk } from './ExperienceAsk';
import { expHits, roleKey, skillMatches } from '@/lib/expSearch';
import { wordPattern } from '@/lib/skillText';

const spotImages: Record<string, string> = { qwiklabs: spotQwiklabs, azure: spotAzure };

const pad = (n: number) => String(n).padStart(2, '0');
const count = (n: number) => `${n} project${n === 1 ? '' : 's'}`;

// Stops the loading shimmer behind a thumbnail once its media has painted.
const ready = (e: SyntheticEvent<HTMLElement>) => e.currentTarget.parentElement?.classList.add('ready');

export function Experience() {
  const banner = art('scene-experience');
  const [params, setParams] = useSearchParams();
  const map = params.get('view') === 'map';
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const matches = skillMatches(q);
  const label = picked && matches.includes(picked) ? picked : matches[0];
  const hits = label ? expHits(label) : null;
  const projectCount = hits ? [...hits.projects.values()].reduce((n, l) => n + l.length, 0) : 0;
  const summary = hits
    ? hits.employers.size
      ? `${label}: ${hits.roles.size} role highlight${hits.roles.size === 1 ? '' : 's'} and ${projectCount} work project${projectCount === 1 ? '' : 's'} across ${hits.employers.size} employer${hits.employers.size === 1 ? '' : 's'}`
      : hits.others.length
        ? `${label} is not part of my employer work, but I have used it in ${hits.others.length} other project${hits.others.length === 1 ? '' : 's'}.`
        : `${label} is not named in my work history. Check the Skills screen.`
    : '';
  const mark = (text: string) => {
    if (!label) return text;
    const parts = text.split(new RegExp(wordPattern(label), 'i'));
    return parts.map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
  };
  const setView = (v: 'list' | 'map') => {
    if (v === 'map') track('map-open');
    setParams(v === 'map' ? { view: 'map' } : {}, { replace: true });
  };
  return (
    <>
      <ScreenHead
        kicker="Where I've worked"
        title="Experience"
        meta={`${roleCount} roles since ${employers.at(-1)!.roles.at(-1)!.start.slice(0, 4)}`}
      />
      <div className="viewtoggle" role="tablist" aria-label="Experience view">
        <button role="tab" aria-selected={!map} className={!map ? 'on' : ''} onClick={() => setView('list')}>
          List
        </button>
        <button role="tab" aria-selected={map} className={map ? 'on' : ''} onClick={() => setView('map')}>
          Map
        </button>
      </div>
      {map ? (
        <div className="body">
          <CareerMap />
        </div>
      ) : (
        <div className="body">
          {banner && <img className="banner" src={banner} alt="" />}
          <ExperienceAsk
            q={q}
            setQ={setQ}
            label={label}
            setPicked={setPicked}
            summary={summary}
            others={hits && !hits.employers.size ? hits.others : []}
          />
          <div className="missions">
            {employers.map((e, i) => {
              const t = tenure(e);
              return (
                <div
                  key={e.company}
                  className={`slant mission ${hits && hits.employers.size > 0 && !hits.employers.has(e.company) ? 'dim' : ''}`}
                >
                  <div className="in">
                    <div className="num">{pad(employers.length - i)}</div>
                    <div>
                      <h3 className={i % 2 ? 'cyan' : 'pink'}>{e.company}</h3>
                      <div className="co">{e.location}</div>
                      <p className="about">{e.about}</p>
                      <ol className={`steps ${e.roles.length > 1 ? 'multi' : ''}`}>
                        {e.roles.map((r) => (
                          <li
                            key={r.start}
                            className={`step ${hits && e.roles.some((x) => hits.roles.has(roleKey(e.company, x.start))) && !hits.roles.has(roleKey(e.company, r.start)) ? 'dim' : ''}`}
                          >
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
                                  <li key={b}>{mark(b)}</li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ol>
                      {hits?.projects.get(e.company) && (
                        <p className="exp-proj">
                          Used in:{' '}
                          {hits.projects.get(e.company)!.map((p) => (
                            <Link key={p.headline} to={`/projects/${projectSlug(p)}${p.parent ? '?type=work' : ''}`}>
                              {p.headline}
                            </Link>
                          ))}
                        </p>
                      )}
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
      )}
    </>
  );
}

export function Education() {
  const scene = art('scene-education');
  return (
    <>
      <ScreenHead kicker="Background" title="Education" meta="2005 – 2021" />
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
            <div className="tags">
              {degreeAreas.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </div>
            <ul className="bullets">
              <li>
                Final-year research: an experience-based developer recommendation system that uses machine learning to
                suggest team compositions.
              </li>
              <li>IEEE volunteer: co-led the design team for SLSYW Congress 2019.</li>
            </ul>
            <ul className="roles">
              {degreeRoles.map(([role, org]) => (
                <li key={org}>
                  <b>{role}</b>
                  <small>{org}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="slant degree school">
          <div className="in">
            <div className="row-head">
              <span className="when">{school.when}</span>
              <span className="zscore">
                <small>Z-score</small>
                <b className="cyan">{school.zScore}</b>
              </span>
            </div>
            <h3>{school.title}</h3>
            <div className="co">{school.name}</div>
            <p className="feat">
              <b>Top 200</b>
              <span>{school.scholarship}</span>
            </p>
            <div className="tags">
              {school.subjects.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <h4>Clubs &amp; societies</h4>
            <ul className="bullets">
              {school.clubs.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="slant degree certs">
          <div className="in">
            <div className="row-head">
              <h3>Online learning</h3>
              <span className="when">{learning.when}</span>
            </div>
            <div className="cert-stats">
              {learning.stats.map(([n, label]) => (
                <div key={label}>
                  <b>{n}</b>
                  <small>{label}</small>
                </div>
              ))}
            </div>
            <h4>Google Cloud specialisations</h4>
            <ul className="cert-list">
              {learning.specialisations.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noreferrer">
                    {c.name}
                  </a>
                  <small>{c.when}</small>
                </li>
              ))}
            </ul>
            <h4>Also</h4>
            <ul className="cert-list">
              {learning.notable.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noreferrer">
                    {c.name}
                  </a>
                  <small>{c.by}</small>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <section className="spotlight" aria-labelledby="spot-title">
          <h3 id="spot-title" className="cyan">
            From the spotlight
          </h3>
          <div className="spot-grid">
            {spotlight.wins.map((w) => (
              <a key={w.url} className="slant spot-win" href={w.url} target="_blank" rel="noreferrer">
                <div className="in">
                  <img src={spotImages[w.image]} alt="" loading="lazy" />
                  <div>
                    <span className="badge live">Winner</span>
                    <h4>{w.title}</h4>
                    <small>
                      {w.by}
                      {w.when && ` · ${w.when}`}
                    </small>
                    <p>{w.note}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function ProjectCard({ p, n, type }: { p: Project; n: number; type?: ProjectCategory }) {
  const subs = subProjects(p).length;
  const to = `/projects/${projectSlug(p)}${type ? `?type=${type}` : ''}`;
  return (
    <article className="save">
      <Link className="cover" to={to} aria-label={`Open ${p.headline}`} />
      <div className={`shot ${p.thumb || p.video || p.image ? '' : 'ready empty'}`}>
        {p.thumb ? (
          <img src={p.thumb} alt="" loading="lazy" onLoad={ready} />
        ) : p.video ? (
          <video src={p.video} muted loop playsInline autoPlay preload="metadata" onLoadedData={ready} />
        ) : (
          p.image && <img src={p.image} alt="" loading="lazy" onLoad={ready} />
        )}
        {!p.thumb && !p.video && !p.image && <span className="ph">{p.headline}</span>}
        <span className="slot">{pad(n)}</span>
        {!p.image && !p.thumb && p.stat && <span className="stat">{p.stat}</span>}
      </div>
      <div className="meta">
        <span className="tag">{p.tag}</span>
        <h3>{p.headline}</h3>
        <p>{p.description}</p>
        {subs > 0 && !type && (
          <Link className="subs-note" to="/projects?type=work">
            + {subs} sub-projects in Work
          </Link>
        )}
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

// A smaller piece of work inside a main project: no media, just the essentials.
function SubCard({ p, n }: { p: Project; n: string }) {
  const to = `/projects/${projectSlug(p)}?type=work`;
  return (
    <article className="save sub">
      <Link className="cover" to={to} aria-label={`Open ${p.headline}`} />
      <div className="meta">
        <span className="tag">
          <b>{n}</b> Sub-project
        </span>
        <h3>{p.headline}</h3>
        <p>{p.description}</p>
        <div className="go">
          <span className="logos">
            {p.tech.map((name) => (
              <span key={name} className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}>
                <TechIcon name={name} size={16} />
              </span>
            ))}
          </span>
          <Link to={to}>View →</Link>
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  // ?type=work etc. filters the grid; the choice stays in the URL so it can be
  // shared and so a case study can link back to the same view.
  const [params, setParams] = useSearchParams();
  const type = categories.find((c) => c.id === params.get('type'))?.id;
  const shown = projectList(type);
  const pick = (id?: ProjectCategory) => setParams(id ? { type: id } : {}, { replace: true });
  const main = shown.filter((p) => !p.parent);
  // Work is grouped by company, each main project followed by its sub-projects.
  const companies = [...new Set(main.map((p) => p.tag))];

  return (
    <>
      <ScreenHead kicker="Things I've built" title="Projects" meta={count(shown.length)} />
      <div className="body">
        <div className="filters" role="group" aria-label="Filter projects">
          {[{ id: undefined, label: 'All' }, ...categories].map((c) => (
            <button
              key={c.label}
              className={`chip ${type === c.id ? 'on' : ''}`}
              aria-pressed={type === c.id}
              onClick={() => pick(c.id)}
            >
              {c.label}
              <span>{projectList(c.id).length}</span>
            </button>
          ))}
        </div>
        {(!type || type === 'client') && (
          <p className="filters-note">
            Plus freelance web and design work for clients on Fiverr (2013–2018), not listed here.{' '}
            <Link to="/experience">See Experience →</Link>
          </p>
        )}
        {type === 'work' ? (
          <div key="work" className="companies">
            {companies.map((company) => (
              <section key={company} className="company">
                <h3 className="company-head">
                  {company}
                  <span>{count(shown.filter((p) => p.tag === company).length)}</span>
                </h3>
                <div className="saves">
                  {main
                    .filter((p) => p.tag === company)
                    .map((p) => {
                      const subs = subProjects(p);
                      const n = main.indexOf(p) + 1;
                      const card = <ProjectCard key={p.headline} p={p} n={n} type={type} />;
                      if (!subs.length) return card;
                      return (
                        <div key={p.headline} className="family">
                          {card}
                          <div className="subs">
                            {subs.map((q, i) => (
                              <SubCard key={q.headline} p={q} n={`${pad(n)}.${i + 1}`} />
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div key={type ?? 'all'} className="saves">
            {shown.map((p, i) => (
              <ProjectCard key={p.headline} p={p} n={i + 1} type={type} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export function Contact() {
  const [fit, setFit] = useState(false);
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
          {/* Everything a recruiter screens for, on one card. */}
          <dl className="hire">
            {hireFacts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div className="wide">
              <dt>Core stack</dt>
              <dd className="stack">
                {hireStack.map((name) => (
                  <span
                    key={name}
                    className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}
                    title={techLabels[name]}
                  >
                    <TechIcon name={name} size={18} />
                    {techLabels[name]}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
          <button type="button" className="fit-open" onClick={() => setFit(true)}>
            <b>Is it a fit?</b>
            <small>Three quick questions, honest answer</small>
          </button>
          {fit && <FitCheck onClose={() => setFit(false)} />}
          <Link className="rc-link" to="/recruiter">
            One-page recruiter summary →
          </Link>
          <ReplyNote />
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
