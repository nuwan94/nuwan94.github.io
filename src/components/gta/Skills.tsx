import { useEffect, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { areaSlug, skillGroups } from '@/data/profile';
import { projects } from '@/data/projects';
import { lightChipLogos, TechIcon, techLabels, type TechIconName } from '@/components/site/tech-icons';
import { sfx } from '@/lib/sfx';
import { ArtIcon, ScreenHead } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

// Skill names map to logos by their label ("Spring Boot" -> springBoot).
const iconFor = new Map(
  (Object.entries(techLabels) as [TechIconName, string][]).map(([name, label]) => [label.toLowerCase(), name]),
);

// How many projects on the Projects screen use a given technology.
const projectCount = (name?: TechIconName) => (name ? projects.filter((p) => p.tech.includes(name)).length : 0);

const initials = (label: string) =>
  label
    .split(/[\s/.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

// Skills as a pause-menu list: pick an area on the left (click, or the arrow
// keys) and its tools fill the panel on the right.
export function Skills() {
  // ?area=backend (from a project page's tech tiles) opens on that area.
  const [params] = useSearchParams();
  const [active, setActive] = useState(() =>
    Math.max(0, skillGroups.findIndex((g) => areaSlug(g.title) === params.get('area'))),
  );
  const group = skillGroups[active];

  const select = (i: number) => {
    const next = (i + skillGroups.length) % skillGroups.length;
    if (next !== active) sfx.play('select');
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
      setActive((a) => (a + step + skillGroups.length) % skillGroups.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <ScreenHead kicker="What I work with" title="Skills" meta={`${skillGroups.length} areas`} />
      <div className="body skills-menu">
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
              </div>
            </header>
            <ul className="tech-grid">
              {group.tags.map((label, i) => {
                const icon = iconFor.get(label.toLowerCase());
                const used = projectCount(icon);
                return (
                  <li key={label} className="tech" style={{ '--i': i } as CSSProperties}>
                    <span className={`logo ${icon && lightChipLogos.has(icon) ? 'light' : ''}`}>
                      {icon ? <TechIcon name={icon} size={30} /> : <span className="mono">{initials(label)}</span>}
                    </span>
                    <span className="label">
                      <b>{label}</b>
                      {used > 0 && (
                        <small>
                          {used} project{used > 1 ? 's' : ''}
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
