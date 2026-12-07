import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectSlug, type Project } from '@/data/projects';
import { skillMatches } from '@/lib/expSearch';
import { track } from '@/lib/track';

const examples = ['Kafka', 'Spring Boot', 'React', 'AWS'];

// "Ask about a technology" for the Experience list: the roles that used it
// stay lit, the rest dim. State lives in Experience, which owns the list.
export function ExperienceAsk({
  q,
  setQ,
  label,
  setPicked,
  summary,
  others = [],
}: {
  q: string;
  setQ: (q: string) => void;
  label?: string;
  setPicked: (l: string | null) => void;
  summary: string;
  others?: Project[];
}) {
  const matches = skillMatches(q);

  // Which technology people look up (the skill's name, never what they typed).
  useEffect(() => {
    if (!label) return;
    const t = setTimeout(() => track('exp-search', { skill: label }), 1200);
    return () => clearTimeout(t);
  }, [label]);

  return (
    <div className="ask exp-ask">
      <label className="ask-box">
        <span aria-hidden>?</span>
        <input
          value={q}
          placeholder={`Where did you use…  e.g. ${examples.join(', ')}`}
          aria-label="Ask where a technology was used"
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
      {q.trim() && !label && <p className="ask-none">Nothing by that name yet. Try a tool from the Skills screen.</p>}
      {label && (
        <div className="exp-ask-sum">
          {matches.length > 1 && (
            <div className="ask-matches">
              {matches.map((m) => (
                <button key={m} type="button" className={m === label ? 'on' : ''} onClick={() => setPicked(m)}>
                  {m}
                </button>
              ))}
            </div>
          )}
          <p className="ask-count">{summary}</p>
          {others.length > 0 && (
            <p className="exp-proj">
              {others.map((p) => (
                <Link key={p.headline} to={`/projects/${projectSlug(p)}`}>
                  {p.headline}
                </Link>
              ))}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
