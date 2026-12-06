import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { duration, employers, period, tenure, type Employer } from '@/data/profile';
import { projectSlug, projects, type Project, type ProjectCategory } from '@/data/projects';
import { TechIcon, techLabels } from '@/components/site/tech-icons';
import { progress } from '@/lib/progress';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';

// The career as a GTA-style minimap: one winding road from the first freelance
// gig to today, with a stop for every job and project in order. Click a project
// to open its case study, or press "Start the drive" and ride along.

const W = 1000;
const H = 680;
const LANES = [100, 260, 420, 580];
const X0 = 110;
const X1 = 890;
const R = 80;

type Sample = { x: number; y: number; a: number };

// The road, sampled every 2px so positions and heading are plain lookups.
const road: Sample[] = (() => {
  const pts: Sample[] = [];
  const line = (x0: number, x1: number, y: number) => {
    const dir = Math.sign(x1 - x0);
    for (let x = x0; dir > 0 ? x < x1 : x > x1; x += dir * 2) pts.push({ x, y, a: dir > 0 ? 0 : Math.PI });
  };
  const arc = (cx: number, cy: number, right: boolean) => {
    for (let t = 0; t < Math.PI; t += 2 / R) {
      const th = right ? -Math.PI / 2 + t : Math.PI * 1.5 - t;
      pts.push({ x: cx + R * Math.cos(th), y: cy + R * Math.sin(th), a: right ? th + Math.PI / 2 : th - Math.PI / 2 });
    }
  };
  line(X0, X1, LANES[0]);
  arc(X1, LANES[0] + R, true);
  line(X1, X0, LANES[1]);
  arc(X0, LANES[1] + R, false);
  line(X0, X1, LANES[2]);
  arc(X1, LANES[2] + R, true);
  line(X1, X0, LANES[3]);
  return pts;
})();
const LAST = road.length - 1;
const at = (f: number) => road[Math.max(0, Math.min(LAST, Math.round(f * LAST)))];
const roadPath = 'M' + road.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L');

const COLORS: Record<ProjectCategory | 'job' | 'edu', string> = {
  job: '#3ce0e8',
  edu: '#ffffff',
  work: '#ff3d8b',
  client: '#ffd23d',
  side: '#6ee7a8',
  university: '#a78bfa',
};
const LEGEND: [keyof typeof COLORS, string][] = [
  ['job', 'Job'],
  ['work', 'Work project'],
  ['client', 'Client'],
  ['side', 'Side project'],
  ['university', 'University'],
];

type Stop = {
  id: string;
  kind: 'job' | 'edu' | 'project';
  date: string;
  label: string;
  color: string;
  f: number;
  employer?: Employer;
  project?: Project;
  x: number;
  y: number;
  ox: number;
  oy: number;
};

const stops: Stop[] = (() => {
  const raw: Omit<Stop, 'f' | 'x' | 'y' | 'ox' | 'oy'>[] = [
    ...employers.map((e) => ({
      id: `job-${e.company}`,
      kind: 'job' as const,
      date: tenure(e).start,
      label: e.company.replace(/ (Inc|Technologies)$/, ''),
      color: COLORS.job,
      employer: e,
    })),
    { id: 'edu', kind: 'edu' as const, date: '2017-03', label: 'University of Kelaniya', color: COLORS.edu },
    ...projects
      .filter((p) => !p.parent && p.started)
      .map((p) => ({
        id: `p-${projectSlug(p)}`,
        kind: 'project' as const,
        date: p.started!,
        label: p.headline,
        color: COLORS[p.category],
        project: p,
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  return raw.map((s, i) => {
    const f = 0.035 + (0.93 * i) / (raw.length - 1);
    const p = at(f);
    // Projects sit beside the road, alternating sides; jobs and school are on it.
    const side = s.kind === 'project' ? (i % 2 ? 1 : -1) * 34 : 0;
    return { ...s, f, x: p.x, y: p.y, ox: p.x - Math.sin(p.a) * side, oy: p.y + Math.cos(p.a) * side };
  });
})();

const year = (d: string) => d.slice(0, 4);

export function CareerMap() {
  const navigate = useNavigate();
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [pos, setPos] = useState(stops[0].f); // the car, as a fraction of the road
  const [driving, setDriving] = useState(false);
  const raf = useRef(0);
  const stopAt = useRef(0);

  const stopDrive = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setDriving(false);
  }, []);

  const goTo = useCallback(
    (i: number) => {
      stopDrive();
      setSel(i);
      setPos(stops[i].f);
      sfx.play('tick');
    },
    [stopDrive],
  );

  const drive = () => {
    if (driving) return stopDrive();
    track('map-drive');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Start from the beginning, or from here if the drive was paused midway.
    let i = sel >= stops.length - 1 ? 0 : sel;
    setDriving(true);
    setSel(i);
    setPos(stops[i].f);
    stopAt.current = i;
    if (reduce) {
      const timer = window.setInterval(() => {
        i += 1;
        if (i >= stops.length) return (clearInterval(timer), setDriving(false));
        setSel(i);
        setPos(stops[i].f);
      }, 1100);
      raf.current = timer as unknown as number;
      return;
    }
    let last = performance.now();
    let f = stops[i].f;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      f += dt * 0.000042; // about 22 seconds end to end
      const next = stops[i + 1];
      if (next && f >= next.f) {
        i += 1;
        setSel(i);
        sfx.play('tick');
      }
      if (f >= stops[stops.length - 1].f) {
        setPos(stops[stops.length - 1].f);
        setSel(stops.length - 1);
        setDriving(false);
        progress.once('ach-drive');
        return;
      }
      setPos(f);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Left and right step between stops.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      goTo(Math.max(0, Math.min(stops.length - 1, sel + step)));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, sel]);

  const open = (s: Stop, i: number) => {
    if (s.kind === 'project') {
      sfx.play('confirm');
      navigate(`/projects/${projectSlug(s.project!)}`);
    } else goTo(i);
  };

  const car = at(pos);
  const cur = stops[sel];
  const years = useMemo(() => {
    const seen = new Set<string>();
    return stops.filter((s) => (seen.has(year(s.date)) ? false : (seen.add(year(s.date)), true)));
  }, []);

  return (
    <div className="cmap">
      <div className="cmap-screen">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Career map: a road through every job and project">
          <defs>
            <pattern id="blocks" width="60" height="60" patternUnits="userSpaceOnUse">
              <rect width="60" height="60" fill="#150f2b" />
              <rect x="6" y="6" width="48" height="48" rx="4" fill="#1b1436" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#blocks)" />
          <path d={roadPath} className="road-edge" />
          <path d={roadPath} className="road" />
          <path d={roadPath} className="road-line" />
          <path d={roadPath} className="road-done" style={{ strokeDasharray: `${pos * LAST * 2} 99999` }} />

          <text x={X0 - 70} y={LANES[0] - 34} className="flag">
            START · 2013
          </text>
          <text x={X0 - 6} y={LANES[3] + 56} className="flag now">
            NOW
          </text>

          {years.map((s) => (
            <text key={s.date} x={s.x} y={s.y + (s.kind === 'job' ? 36 : 5)} className="yr" textAnchor="middle">
              {year(s.date)}
            </text>
          ))}

          {stops.map((s, i) => {
            const active = i === sel;
            const showLabel = active || hover === i || s.kind === 'job';
            const shift = Math.max(110, Math.min(W - 110, s.ox)) - s.ox;
            return (
              <g
                key={s.id}
                className={`stop ${s.kind} ${active ? 'on' : ''}`}
                role="link"
                tabIndex={0}
                aria-label={`${s.label}, ${year(s.date)}${s.kind === 'project' ? ', open case study' : ''}`}
                onClick={() => open(s, i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open(s, i))}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
              >
                {s.kind === 'project' && <line x1={s.x} y1={s.y} x2={s.ox} y2={s.oy} className="stem" />}
                <circle cx={s.ox} cy={s.oy} r={26} className="hit" />
                {s.kind === 'job' ? (
                  <>
                    <circle cx={s.ox} cy={s.oy} r={active ? 17 : 14} fill={s.color} className="blip" />
                    <circle cx={s.ox} cy={s.oy} r={6} fill="#0b0818" />
                  </>
                ) : s.kind === 'edu' ? (
                  <path
                    d={`M${s.ox},${s.oy - 15}L${s.ox + 15},${s.oy}L${s.ox},${s.oy + 15}L${s.ox - 15},${s.oy}Z`}
                    fill={s.color}
                    className="blip"
                  />
                ) : (
                  <rect
                    x={s.ox - (active ? 11 : 8)}
                    y={s.oy - (active ? 11 : 8)}
                    width={active ? 22 : 16}
                    height={active ? 22 : 16}
                    rx={3}
                    fill={s.color}
                    className="blip"
                  />
                )}
                {showLabel && (
                  <text
                    x={s.ox + shift}
                    y={s.oy + (s.kind === 'project' ? (s.oy < s.y ? -22 : 34) : -26)}
                    textAnchor="middle"
                    className="tag"
                  >
                    {s.label}
                  </text>
                )}
              </g>
            );
          })}

          <g transform={`translate(${car.x} ${car.y}) rotate(${(car.a * 180) / Math.PI})`} className="car">
            <polygon points="16,0 -11,-11 -5,0 -11,11" />
          </g>
        </svg>

        <div className="cmap-hud">
          <span className="compass" aria-hidden>
            N
          </span>
          <button type="button" className="drive" onClick={drive}>
            {driving
              ? 'Pause'
              : sel >= stops.length - 1
                ? 'Drive again'
                : sel > 0
                  ? 'Resume the drive'
                  : 'Start the drive'}
          </button>
        </div>
        <ul className="cmap-legend" aria-label="Legend">
          {LEGEND.map(([k, l]) => (
            <li key={k}>
              <i style={{ background: COLORS[k] }} className={k === 'job' ? 'dot' : ''} />
              {l}
            </li>
          ))}
        </ul>
      </div>

      <aside className="slant cmap-card" aria-live="polite">
        <div className="in">
          <small>
            Stop {String(sel + 1).padStart(2, '0')} / {stops.length} · {year(cur.date)}
          </small>
          {cur.kind === 'job' && cur.employer && <JobCard e={cur.employer} />}
          {cur.kind === 'edu' && (
            <>
              <h3>University of Kelaniya</h3>
              <p>B.Sc. (Hons) Software Engineering, First Class. 3.74 / 4.00 CGPA, Mar 2017 – Apr 2021.</p>
              <Link className="go" to="/education">
                See education →
              </Link>
            </>
          )}
          {cur.kind === 'project' && cur.project && (
            <>
              <h3>{cur.project.headline}</h3>
              <span className="tg">{cur.project.tag}</span>
              <p>{cur.project.description}</p>
              <div className="techs">
                {cur.project.tech.slice(0, 8).map((t) => (
                  <span key={t} title={techLabels[t]}>
                    <TechIcon name={t} size={18} />
                  </span>
                ))}
              </div>
              <Link className="go" to={`/projects/${projectSlug(cur.project)}`}>
                Open case study →
              </Link>
            </>
          )}
          <div className="step">
            <button
              type="button"
              onClick={() => goTo(Math.max(0, sel - 1))}
              disabled={sel === 0}
              aria-label="Previous stop"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => goTo(Math.min(stops.length - 1, sel + 1))}
              disabled={sel === stops.length - 1}
              aria-label="Next stop"
            >
              →
            </button>
            <span>or use the arrow keys</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

function JobCard({ e }: { e: Employer }) {
  const t = tenure(e);
  return (
    <>
      <h3>{e.company}</h3>
      <span className="tg">
        {e.location} · {period(t.start, t.end)} · {duration(t.start, t.end)}
      </span>
      <p>{e.about}</p>
      <ul className="roles">
        {e.roles.map((r) => (
          <li key={r.start}>
            <b>{r.role}</b>
            <small>{period(r.start, r.end)}</small>
          </li>
        ))}
      </ul>
    </>
  );
}
