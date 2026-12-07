import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import { areaFor, areaSlug, employers, skillGroups } from '@/data/profile';
import { parentOf, projects, projectSlug, type Project } from '@/data/projects';
import { lightChipLogos, TechIcon, techLabels, type TechIconName } from '@/components/site/tech-icons';
import { sfx } from '@/lib/sfx';
import { progress } from '@/lib/progress';
import { track } from '@/lib/track';
import { mentions, rankSkills } from '@/lib/skillText';
import { useCheat } from '@/lib/cheats';
import { ArtIcon, ScreenHead } from './ui';
import { OPEN_AI } from './AiPopup';

const pad = (n: number) => String(n).padStart(2, '0');

// Skill names map to logos by their label ("Spring Boot" -> springBoot).
const iconFor = new Map(
  (Object.entries(techLabels) as [TechIconName, string][]).map(([name, label]) => [label.toLowerCase(), name]),
);

// Projects on the Projects screen that use a given technology.
const projectsUsing = (name?: TechIconName) => (name ? projects.filter((p) => p.tech.includes(name)) : []);

// Sub-projects open in the Work view, where they're listed.
const projectHref = (p: Project) => `/projects/${projectSlug(p)}${p.parent ? '?type=work' : ''}`;

// Popup listing the projects that use a skill. Portalled to the menu root and
// placed with fixed coordinates, because the slanted panel clips its children.
function SkillProjects({
  label,
  list,
  anchor,
  onClose,
}: {
  label: string;
  list: Project[];
  anchor: HTMLElement;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const r = anchor.getBoundingClientRect();
  // Long lists go two columns wide, so the popup never needs to scroll.
  const wide = list.length > 5 && window.innerWidth > 640;
  const width = wide ? 540 : 290;
  const height = 44 + Math.ceil(list.length / (wide ? 2 : 1)) * 48;
  const below = r.bottom + 8 + height < window.innerHeight || r.top < height + 8;
  const style: CSSProperties = {
    width,
    left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
    ...(below ? { top: r.bottom + 8 } : { bottom: window.innerHeight - r.top + 8 }),
  };

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node) && !anchor.contains(e.target as Node)) onClose();
    };
    // Esc closes the popup instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
      anchor.focus();
    };
    document.addEventListener('mousedown', away);
    window.addEventListener('keydown', esc, true);
    window.addEventListener('resize', onClose);
    document.querySelector('.screen')?.addEventListener('scroll', onClose);
    ref.current?.querySelector('a')?.focus();
    return () => {
      document.removeEventListener('mousedown', away);
      window.removeEventListener('keydown', esc, true);
      window.removeEventListener('resize', onClose);
      document.querySelector('.screen')?.removeEventListener('scroll', onClose);
    };
  }, [anchor, onClose]);

  return createPortal(
    <div
      ref={ref}
      className={`tech-pop ${wide ? 'wide' : ''}`}
      style={style}
      role="dialog"
      aria-label={`Projects using ${label}`}
    >
      <small>
        {label} · {list.length} project{list.length > 1 ? 's' : ''}
      </small>
      <ul>
        {list.map((p) => (
          <li key={p.headline}>
            <Link to={projectHref(p)}>
              <b>{p.headline}</b>
              <span>{p.parent ? `Sub-project · ${parentOf(p)?.headline}` : p.tag}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>,
    document.querySelector('.gta') ?? document.body,
  );
}

const initials = (label: string) =>
  label
    .split(/[\s/.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

// Everything the site knows about one skill: its area, the projects that use it
// (by logo tag or by name in the write-up) and the work bullets that mention it.
function askAbout(label: string) {
  const icon = iconFor.get(label.toLowerCase());
  const used = projects.filter(
    (p) => (icon && p.tech.includes(icon)) || mentions(`${p.headline} ${p.description}`, label),
  );
  const atWork = employers.flatMap((e) =>
    e.roles.flatMap((r) =>
      r.bullets.filter((b) => mentions(b, label)).map((b) => ({ company: e.company, role: r.role, b })),
    ),
  );
  return { icon, used, atWork, area: areaFor(label) };
}

const allSkills = [...new Set(skillGroups.flatMap((g) => g.tags))];
const examples = ['Kafka', 'Spring Boot', 'React', 'AWS'].filter((t) => allSkills.includes(t));

// "Ask Nuwan": type a technology, see where it's been used.
function AskNuwan({ onArea }: { onArea: (title: string) => void }) {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const query = q.trim().toLowerCase();
  const matches = rankSkills(allSkills, query);
  const label = picked && matches.includes(picked) ? picked : matches[0];
  const info = label ? askAbout(label) : null;

  // Which technology people look up (the skill's name, never what they typed),
  // counted once the answer has stayed on screen for a moment.
  useEffect(() => {
    if (!label) return;
    const t = setTimeout(() => {
      track('skill-search', { skill: label });
      progress.once('ach-skill');
    }, 1200);
    return () => clearTimeout(t);
  }, [label]);

  return (
    <div className="ask">
      <label className="ask-box">
        <span aria-hidden>?</span>
        <input
          value={q}
          placeholder={`Ask about a technology, e.g. ${examples.join(', ')}`}
          aria-label="Ask about a technology"
          onChange={(e) => {
            setQ(e.target.value);
            setPicked(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && q) {
              e.stopPropagation();
              e.nativeEvent.stopImmediatePropagation();
              setQ('');
            }
          }}
        />
        {q && (
          <button type="button" aria-label="Clear" onClick={() => setQ('')}>
            ×
          </button>
        )}
      </label>
      {query && !label && (
        <p className="ask-none">Nothing by that name yet. Try one of the tools in the areas below.</p>
      )}
      {info && label && (
        <div className="slant ask-card">
          <div className="in">
            {matches.length > 1 && (
              <div className="ask-matches">
                {matches.map((m) => (
                  <button key={m} type="button" className={m === label ? 'on' : ''} onClick={() => setPicked(m)}>
                    {m}
                  </button>
                ))}
              </div>
            )}
            <header>
              <span className={`logo ${info.icon && lightChipLogos.has(info.icon) ? 'light' : ''}`}>
                {info.icon ? <TechIcon name={info.icon} size={30} /> : <span className="mono">{initials(label)}</span>}
              </span>
              <div>
                <h3>{label}</h3>
                {info.area && (
                  <button type="button" className="ask-area" onClick={() => onArea(info.area!.title)}>
                    {info.area.title} · see the area →
                  </button>
                )}
              </div>
            </header>
            <p className="ask-count">
              {info.used.length
                ? `Used in ${info.used.length} project${info.used.length > 1 ? 's' : ''}`
                : 'No project write-up names it yet'}
              {info.atWork.length > 0 &&
                ` · in ${info.atWork.length} work highlight${info.atWork.length > 1 ? `s, newest ${Math.min(3, info.atWork.length)} shown` : ''}`}
            </p>
            {info.used.length > 0 && (
              <ul className="ask-projects">
                {info.used.map((p) => (
                  <li key={p.headline}>
                    <Link to={projectHref(p)}>
                      <b>{p.headline}</b>
                      <span>{p.parent ? `Sub-project · ${parentOf(p)?.headline}` : p.tag}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {info.atWork.slice(0, 3).map((w) => (
              <blockquote key={w.b}>
                {w.b}
                <cite>
                  {w.role}, {w.company}
                </cite>
              </blockquote>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Skills as a pause-menu list: pick an area on the left (click, or the arrow
// keys) and its tools fill the panel on the right.
export function Skills() {
  // ?area=backend (from a project page's tech tiles) opens on that area.
  const [params] = useSearchParams();
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      skillGroups.findIndex((g) => areaSlug(g.title) === params.get('area')),
    ),
  );
  const group = skillGroups[active];
  const [open, setOpen] = useState<{ label: string; el: HTMLElement } | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const motherload = useCheat('maxed');

  const select = (i: number) => {
    const next = (i + skillGroups.length) % skillGroups.length;
    if (next !== active) sfx.play('select');
    setOpen(null);
    setActive(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, select')) return;
      const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      sfx.play('select');
      setOpen(null);
      setActive((a) => (a + step + skillGroups.length) % skillGroups.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <ScreenHead kicker="What I work with" title="Skills" meta={`${skillGroups.length} areas`} />
      <div className="body skills-menu">
        <AskNuwan
          onArea={(title) =>
            select(
              Math.max(
                0,
                skillGroups.findIndex((g) => g.title === title),
              ),
            )
          }
        />
        <div className="skill-list" role="tablist" aria-label="Skill areas" aria-orientation="vertical">
          {skillGroups.map((g, i) => (
            <button
              key={g.title}
              role="tab"
              id={`skill-tab-${i}`}
              aria-selected={i === active}
              aria-controls="skill-panel"
              tabIndex={i === active ? 0 : -1}
              className={`menu-row ${i === active ? 'active' : ''}`}
              data-sfx="none"
              onClick={() => select(i)}
            >
              <span className="idx">{pad(i + 1)}</span>
              <span className="name">
                <b>{g.title}</b>
                <small>{g.sub}</small>
              </span>
              <span className="count">{g.tags.length}</span>
            </button>
          ))}
          <p className="skill-hint">
            <kbd>↑</kbd>
            <kbd>↓</kbd> to browse
          </p>
        </div>

        <div
          key={group.title}
          id="skill-panel"
          role="tabpanel"
          aria-labelledby={`skill-tab-${active}`}
          className={`slant skill-panel ${group.accent}`}
        >
          <div className="in">
            <header className="panel-head">
              <ArtIcon name={group.icon} accent={group.accent} />
              <div>
                <span className="kicker">
                  Area {pad(active + 1)} / {pad(skillGroups.length)}
                </span>
                <h3>{group.title}</h3>
                <p>{group.sub}</p>
                {group.title === 'AI Tooling' && (
                  <button type="button" className="ai-link" onClick={() => window.dispatchEvent(new Event(OPEN_AI))}>
                    How I work with AI →
                  </button>
                )}
              </div>
            </header>
            <ul className="tech-grid">
              {group.tags.map((label, i) => {
                const icon = iconFor.get(label.toLowerCase());
                const list = projectsUsing(icon);
                const used = list.length;
                const isOpen = open?.label === label;
                return (
                  <li
                    key={label}
                    className={`tech ${used ? 'has-projects' : ''} ${isOpen ? 'open' : ''}`}
                    style={{ '--i': i } as CSSProperties}
                  >
                    {used > 0 && (
                      <button
                        className="tech-hit"
                        aria-label={`${label}: show ${used} project${used > 1 ? 's' : ''}`}
                        aria-expanded={isOpen}
                        aria-haspopup="dialog"
                        onClick={(e) => {
                          const el = e.currentTarget;
                          setOpen((o) => (o?.label === label ? null : { label, el }));
                        }}
                      />
                    )}
                    {isOpen && open && <SkillProjects label={label} list={list} anchor={open.el} onClose={close} />}
                    <span className={`logo ${icon && lightChipLogos.has(icon) ? 'light' : ''}`}>
                      {icon ? <TechIcon name={icon} size={30} /> : <span className="mono">{initials(label)}</span>}
                    </span>
                    <span className="label">
                      <b>{label}</b>
                      {(used > 0 || motherload) && (
                        <small className={motherload ? 'cheat' : ''}>
                          {motherload ? 100 : used} project{used > 1 || motherload ? 's' : ''}
                        </small>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
