import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { track } from '@/lib/track';
import { check, MAX_POINTS, PASS_MARK, type LocalShare, type Nationality } from '@/lib/workPass';

const SAT = 'https://www.mom.gov.sg/eservices/services/employment-s-pass-self-assessment-tool';
const money = (n: number) => `S$${n.toLocaleString('en-SG')}`;
const colors = ['#3ce0e8', '#ff1f7a', '#a58bff', '#4ade80', '#ffd23d', '#ff8a3d'];

// My age now, from my birth month (May 1994), so it stays right by itself.
const myAge = () => {
  const now = new Date();
  return now.getFullYear() - 1994 - (now.getMonth() < 4 ? 1 : 0);
};

function Switch<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="wp-switch">
      <legend>{label}</legend>
      <div>
        {options.map(([id, text]) => (
          <label key={id}>
            <input type="radio" name={label} checked={id === value} onChange={() => onChange(id)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// Can this company get me an Employment Pass or S Pass in Singapore? An estimate
// from MOM's published figures; nothing typed here is stored or sent.
export function WorkPass({ onClose }: { onClose: () => void }) {
  const [salary, setSalary] = useState('');
  const [sector, setSector] = useState<'general' | 'financial'>('general');
  const [size, setSize] = useState<'small' | 'big'>('small');
  const [nationality, setNationality] = useState<Nationality>('under5');
  const [local, setLocal] = useState<LocalShare>('middle');
  const [sep, setSep] = useState<'no' | 'yes'>('no');
  const ref = useRef<HTMLDivElement>(null);
  const age = myAge();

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
  useEffect(() => track('work-pass-open'), []);

  const amount = Number(salary);
  const r = check({
    age,
    salary: amount,
    financial: sector === 'financial',
    listed: true,
    degree: true,
    company: size === 'small' ? 'small' : { nationality, local, sep: sep === 'yes' },
  });

  return createPortal(
    <div className="fit wp" role="dialog" aria-modal="true" aria-label="Singapore work pass check" onClick={onClose}>
      <div className="box" ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <div className="wp-who">
          <h3>Can you sponsor me?</h3>
          <span>Nuwan · {age} · Software engineer · First Class degree</span>
        </div>

        <div className="wp-grid">
          <div className="wp-form">
            <label className="wp-salary">
              <span>Fixed monthly salary (S$)</span>
              <input
                inputMode="numeric"
                placeholder={`e.g. ${r.epNeeds}`}
                value={salary}
                onChange={(e) => setSalary(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </label>
            <Switch
              label="Company sector"
              value={sector}
              onChange={setSector}
              options={[
                ['general', 'Non-financial'],
                ['financial', 'Financial services'],
              ]}
            />
            <Switch
              label="Professional staff (PMETs) in Singapore"
              value={size}
              onChange={setSize}
              options={[
                ['small', 'Under 25'],
                ['big', '25 or more'],
              ]}
            />
            {size === 'big' && (
              <>
                <Switch
                  label="Sri Lankans among them"
                  value={nationality}
                  onChange={setNationality}
                  options={[
                    ['under5', 'Under 5%'],
                    ['under25', '5–24%'],
                    ['underThird', '25–33%'],
                    ['third', 'Over a third'],
                  ]}
                />
                <Switch
                  label="Share of locals, compared with your sector"
                  value={local}
                  onChange={setLocal}
                  options={[
                    ['low', 'Lowest 20%'],
                    ['middle', 'Below middle'],
                    ['top', 'Top half'],
                  ]}
                />
                <Switch
                  label="In a Strategic Economic Priorities programme"
                  value={sep}
                  onChange={setSep}
                  options={[
                    ['no', 'No / not sure'],
                    ['yes', 'Yes'],
                  ]}
                />
              </>
            )}
          </div>

          <div className="wp-passes" aria-live="polite">
            <div className={amount ? (r.ep ? 'yes' : 'no') : ''}>
              <b>Employment Pass</b>
              <strong>{amount ? (r.ep ? 'Likely eligible' : 'Not eligible yet') : `From ${money(r.epNeeds)}`}</strong>
              <span>
                {amount ? `Needs ${money(r.epNeeds)} a month` : 'a month, fixed'}
                {r.epNeeds > r.epMin && `, to reach ${PASS_MARK} points`}
              </span>
            </div>
            <div className={amount ? (r.sPass ? 'yes' : 'no') : ''}>
              <b>S Pass</b>
              <strong>{amount ? (r.sPass ? 'Meets the salary' : 'Salary too low') : `From ${money(r.sMin)}`}</strong>
              <span>{amount ? `Needs ${money(r.sMin)} a month` : 'a month, fixed'}, plus company quota</span>
            </div>
          </div>

          <section className="wp-compass" aria-label="COMPASS points">
            <header>
              <span>COMPASS points{r.exempt && ' (exempt at this salary)'}</span>
              <b>{r.points}</b>
            </header>
            <div className="wp-meter" role="img" aria-label={`${r.points} COMPASS points, ${PASS_MARK} needed to pass`}>
              {r.criteria.map(
                (c, n) =>
                  c.points > 0 && (
                    <i
                      key={c.label}
                      style={{ '--c': colors[n], height: `${(c.points / MAX_POINTS) * 100}%` } as CSSProperties}
                    />
                  ),
              )}
              <u title={`${PASS_MARK} to pass`} />
            </div>
            <ul className="wp-key">
              {r.criteria.map((c, n) => (
                <li key={c.label} className={c.points ? '' : 'off'} style={{ '--c': colors[n] } as CSSProperties}>
                  {c.label} <b>{c.points}</b>
                </li>
              ))}
            </ul>
            <header style={{ margin: '10px 0 0' }}>
              <span>Dashed line: {PASS_MARK} to pass</span>
            </header>
          </section>
        </div>

        <em>
          An estimate from MOM’s 2027 figures, not a decision or advice. Assumes the degree is recognised (10 points);
          salary points use the ICT or banking benchmark. What you enter stays in this page. Confirm with{' '}
          <a href={SAT} target="_blank" rel="noreferrer">
            MOM’s official tool ↗
          </a>
          {new Date().getFullYear() > 2027 && ' These figures may now be out of date.'}
        </em>
      </div>
    </div>,
    document.querySelector('.gta') ?? document.body,
  );
}
