import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { contactLinks } from '@/data/links';
import { progress } from '@/lib/progress';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';

// Three quick questions for a recruiter, scored against what the Contact card
// already says: the role I'm after, my core stack, and where/how I can work.
type Option = { label: string; score: number; note: string; level: 'good' | 'ok' | 'gap' };
type Question = { id: string; title: string; weight: number; options: Option[] };

const questions: Question[] = [
  {
    id: 'Role',
    title: 'What kind of role is it?',
    weight: 35,
    options: [
      { label: 'Full-stack', score: 1, note: 'Full-stack is exactly what I look for', level: 'good' },
      { label: 'Backend', score: 1, note: 'Backend is one of my two target roles', level: 'good' },
      { label: 'Frontend', score: 1, note: 'Frontend is a role I’m happy to take on', level: 'good' },
      { label: 'Something else', score: 0.25, note: 'This role is outside what I’m looking for', level: 'gap' },
    ],
  },
  { id: 'Stack', title: 'What’s the main stack?', weight: 35, options: [] },
  {
    id: 'Where',
    title: 'Where, and how would I work?',
    weight: 30,
    options: [
      {
        label: 'Remote, from Sri Lanka is fine',
        score: 1,
        note: 'Remote is my first choice, as a contractor or through an employer of record',
        level: 'good',
      },
      {
        label: 'Remote, but only within our country',
        score: 0.2,
        note: 'I’m based in Sri Lanka, so a role tied to another country would need a conversation',
        level: 'gap',
      },
      {
        label: 'Singapore, can sponsor an Employment Pass',
        score: 1,
        note: 'Singapore with sponsorship works for me',
        level: 'good',
      },
      {
        label: 'Singapore, no sponsorship',
        score: 0.15,
        note: 'I need Employment Pass sponsorship to work in Singapore',
        level: 'gap',
      },
      {
        label: 'Elsewhere, on-site',
        score: 0.3,
        note: 'I’m aiming for remote or Singapore, so this would need a conversation',
        level: 'gap',
      },
    ],
  },
];

const other = (note = 'That stack isn’t my core, though I pick things up quickly'): Option => ({
  label: 'Something else',
  score: 0.3,
  note,
  level: 'gap',
});

// The stack choices depend on the role picked first.
const stackFor: Record<string, Option[]> = {
  'Full-stack': [
    { label: 'Java + React', score: 1, note: 'Java with React is exactly my full-stack combination', level: 'good' },
    {
      label: 'Node.js + React',
      score: 0.85,
      note: 'I’ve built Node.js APIs with React, though Java is my strongest',
      level: 'ok',
    },
    {
      label: 'Java + Angular',
      score: 0.7,
      note: 'Strong on the Java side; I’ve used AngularJS, but React is my main frontend',
      level: 'ok',
    },
    {
      label: 'Python or PHP + a JS framework',
      score: 0.5,
      note: 'I’ve used both Python and PHP, but they aren’t my core backend',
      level: 'ok',
    },
    other('That combination isn’t my core, though I pick things up quickly'),
  ],
  Backend: [
    { label: 'Java / Spring Boot', score: 1, note: 'Java and Spring Boot are my core stack', level: 'good' },
    {
      label: 'Node.js / Express',
      score: 0.75,
      note: 'I’ve built Node.js APIs, though Java is my strongest',
      level: 'ok',
    },
    { label: 'Python', score: 0.5, note: 'I know Python, but it isn’t my core stack', level: 'ok' },
    { label: 'PHP', score: 0.45, note: 'I’ve shipped PHP for clients, but I’d rather work in Java', level: 'ok' },
    other(),
  ],
  Frontend: [
    {
      label: 'React / TypeScript / Next.js',
      score: 1,
      note: 'React and TypeScript are what I use daily',
      level: 'good',
    },
    { label: 'Angular', score: 0.5, note: 'I’ve used AngularJS, but React is my main frontend', level: 'ok' },
    other('I mostly work in React, so another framework would be a stretch at first'),
  ],
  'Something else': [
    { label: 'Java / Spring Boot', score: 0.8, note: 'Java is my core stack', level: 'good' },
    { label: 'React / TypeScript', score: 0.8, note: 'React and TypeScript are in my daily toolkit', level: 'good' },
    { label: 'Python', score: 0.5, note: 'I know Python, but it isn’t my core stack', level: 'ok' },
    other(),
  ],
};

const optionsFor = (step: number, picks: number[]) =>
  step === 1 ? (stackFor[questions[0].options[picks[0]].label] ?? stackFor['Something else']) : questions[step].options;

const email = contactLinks.find((l) => l.label === 'Email')!.href;

function verdict(score: number) {
  if (score >= 85) return { title: 'Strong match', line: 'This looks like a very good fit. Let’s talk.' };
  if (score >= 60) return { title: 'Worth a chat', line: 'A good overlap with a gap or two. Worth a conversation.' };
  return { title: 'Probably not a fit', line: 'Not a match on paper, but tell me more. I’m happy to be proven wrong.' };
}

export function FitCheck({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const done = step >= questions.length;

  useEffect(() => {
    // Esc closes the dialog instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', esc, true);
    ref.current?.focus();
    return () => window.removeEventListener('keydown', esc, true);
  }, [onClose]);

  const chosen = picks.map((p, i) => optionsFor(i, picks)[p]);
  const score = Math.round(chosen.reduce((sum, o, i) => sum + o.score * questions[i].weight, 0));
  const result = verdict(score);

  useEffect(() => track('fit-open'), []);
  useEffect(() => {
    if (done) {
      progress.once('ach-fit');
      track('fit-check', {
        result: result.title,
        score: String(score),
        role: chosen[0].label,
        stack: chosen[1].label,
        where: chosen[2].label,
      });
    }
    // Sent once, when the last question is answered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const answers = questions.map((q, i) => `${q.id}: ${chosen[i]?.label ?? ''}`).join('\n');
  const mail = `${email}?subject=${encodeURIComponent(`Opportunity: ${chosen[0]?.label ?? ''} role`)}&body=${encodeURIComponent(
    `Hi Nuwan,\n\nI ran your fit check (${score}% · ${result.title}).\n\n${answers}\n\nCompany:\nRole:\nNext step:\n`,
  )}`;

  const pick = (n: number) => {
    sfx.play('select');
    setPicks((p) => [...p, n]);
    setStep((s) => s + 1);
  };
  const back = () => {
    setPicks((p) => p.slice(0, -1));
    setStep((s) => Math.max(0, s - 1));
  };

  return createPortal(
    <div className="fit" role="dialog" aria-modal="true" aria-label="Quick fit check" onClick={onClose}>
      <div className="box" ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        {!done ? (
          <>
            <small>
              Question {step + 1} of {questions.length}
            </small>
            <h3>{questions[step].title}</h3>
            <div className="opts">
              {optionsFor(step, picks).map((o, n) => (
                <button key={o.label} type="button" onClick={() => pick(n)}>
                  {o.label}
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" className="back" onClick={back}>
                ← Back
              </button>
            )}
          </>
        ) : (
          <>
            <small>Fit check</small>
            <div className="score">
              <b>{score}%</b>
              <span>{result.title}</span>
            </div>
            <p>{result.line}</p>
            <ul>
              {chosen.map((o, i) => (
                <li key={questions[i].id} className={o.level}>
                  {o.note}
                </li>
              ))}
            </ul>
            <div className="act">
              <a className="go" href={mail}>
                Email me with this
              </a>
              <button type="button" className="back" onClick={() => (setPicks([]), setStep(0))}>
                Start over
              </button>
            </div>
            <em>Your answers stay in this page, and only go anywhere if you send the email.</em>
          </>
        )}
      </div>
    </div>,
    document.querySelector('.gta') ?? document.body,
  );
}
