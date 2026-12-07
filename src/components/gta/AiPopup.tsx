import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Bug, Compass, FlaskConical, Layers, RefreshCw, ShieldCheck, Users, X, type LucideIcon } from 'lucide-react';
import { lightChipLogos, TechIcon, techLabels, type TechIconName } from '@/components/site/tech-icons';
import { track } from '@/lib/track';

export const OPEN_AI = 'ai:open';

const tools: TechIconName[] = ['claude', 'cursor', 'githubCopilot', 'modelContextProtocol', 'lmStudio', 'ollama'];

const handOver: [LucideIcon, string, string][] = [
  [Layers, 'Boilerplate and scaffolding', 'Wiring, config and repetitive code'],
  [FlaskConical, 'Tests', 'Drafting unit and integration tests, which I run against the code'],
  [RefreshCw, 'Refactors and migrations', 'Wide, mechanical changes such as upgrades and restructuring'],
  [Bug, 'Debugging and investigation', 'Reading logs, tracing bugs, exploring unfamiliar code'],
];

const keep: [LucideIcon, string, string][] = [
  [Compass, 'Architecture and design decisions', 'Boundaries, the data model and trade-offs'],
  [ShieldCheck, 'Security and production-sensitive code', 'Anything touching access, data or a live system'],
  [Users, 'Requirements and customer context', 'Understanding the real problem first'],
];

// "How I work with AI", as a popup in the pause-menu style. Opened with the
// OPEN_AI event from the Skills screen and the recruiter summary.
export function AiPopup() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      track('ai-open');
      setOpen(true);
    };
    window.addEventListener(OPEN_AI, show);
    return () => window.removeEventListener(OPEN_AI, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Esc closes the popup instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
    };
    window.addEventListener('keydown', esc, true);
    boxRef.current?.focus();
    return () => window.removeEventListener('keydown', esc, true);
  }, [open]);

  if (!open) return null;

  const rows = (list: [LucideIcon, string, string][], tone: 'got' | 'gold') =>
    list.map(([Icon, title, note], n) => (
      <li key={title} className={tone === 'got' ? 'got' : 'got gold'} style={{ '--i': n } as CSSProperties}>
        <span className="ico">
          <Icon size={16} />
        </span>
        <span className="txt">
          <b>{title}</b>
          <small>{note}</small>
        </span>
      </li>
    ));

  return (
    <div
      className="pause"
      role="dialog"
      aria-modal="true"
      aria-label="How I work with AI"
      onClick={() => setOpen(false)}
    >
      <div className="box" ref={boxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <div className="pause-head">
          <b className="pause-title">How I work with AI</b>
          <button type="button" className="pause-x" aria-label="Close" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>
        <div className="pause-body">
          <div className="ai-lead">
            <b>~90%</b>
            <p>
              Around 90% of development on my latest project, Cut+Dry, was done with AI coding agents. It shortened
              development cycles.{' '}
              <Link to="/projects/cut-dry" onClick={() => setOpen(false)}>
                Read the case study →
              </Link>
            </p>
          </div>
          <section>
            <h4>Tools I use</h4>
            <div className="rc-stack">
              {tools.map((name) => (
                <span key={name} className={`logo ${lightChipLogos.has(name) ? 'light' : ''}`}>
                  <TechIcon name={name} size={18} />
                  {techLabels[name]}
                </span>
              ))}
            </div>
          </section>
          <section>
            <h4>What I hand over</h4>
            <ul>{rows(handOver, 'got')}</ul>
          </section>
          <section>
            <h4>What I keep</h4>
            <ul>{rows(keep, 'gold')}</ul>
          </section>
          <p className="pause-foot">
            <kbd>Esc</kbd> to close
          </p>
        </div>
      </div>
    </div>
  );
}
