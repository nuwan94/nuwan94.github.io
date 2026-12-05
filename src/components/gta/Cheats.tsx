import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { cheats, type Flag } from '@/lib/cheats';
import { sfx } from '@/lib/sfx';
import { useMode } from '@/lib/modes';
import { formatMyTime } from '@/lib/mytime';

// Easter eggs. Typed anywhere on the site (keys echo in a small terminal line
// that hints the rest of a cheat once you've started one), plus a click egg
// on the header avatar. Mostly Silicon Valley nods.

type Toast = { title: string; sub: string; id: number };
type Stamp = { x: number; y: number; id: number };

type Cheat = {
  keys: string[];
  // For the ? help list: the name with most letters hidden, and a teaser.
  masked: string;
  teaser: string;
  run: () => void;
};

const word = (s: string) => s.split('');
const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];
const IDLE_MS = 1800;
const glyph: Record<string, string> = {
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
  escape: 'esc',
  ' ': '␣',
};
const show = (k: string) => glyph[k] ?? k;
// Arrows and named keys read better spaced out; letters run together.
const spaced = (keys: string[]) => keys.some((k) => /[↑↓←→]/.test(k) || k === 'esc');
const joined = (keys: string[]) => keys.join(spaced(keys) ? ' ' : '').replace(/␣/g, ' ');

const SUDO_LINES = [
  '$ sudo hire nuwan',
  '[sudo] password for recruiter: ********',
  'Checking references........ ok',
  'Verifying 5+ yrs Java, Spring Boot, React... ok',
  'Availability: now. Work pass: EP sponsorship required.',
  'Access granted. Opening contact details…',
];

const BANNER = String.raw`
                                          _
  _ __  _   ___      ____ _ _ __       __| | _____   __
 | '_ \| | | \ \ /\ / / _' | '_ \     / _' |/ _ \ \ / /
 | | | | |_| |\ V  V / (_| | | | | _ | (_| |  __/\ V /
 |_| |_|\__,_| \_/\_/ \__,_|_| |_|(_) \__,_|\___| \_/
`;

export function Cheats() {
  const navigate = useNavigate();
  const mode = useMode();
  const [toast, setToast] = useState<Toast | null>(null);
  const [line, setLine] = useState<{ typed: string[]; hint: string[]; done?: boolean } | null>(null);
  const [stamps, setStamps] = useState<Stamp[] | null>(null);
  const [sudo, setSudo] = useState(0); // lines of the sudo transcript shown
  const [help, setHelp] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [magnet, setMagnet] = useState(0); // id of the current run, 0 when off
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The closures only use state setters and navigate, so this is built once.
  const list = useMemo<Cheat[]>(() => {
    const say = (title: string, sub: string) => setToast({ title, sub, id: Date.now() });
    const toggle = (f: Flag) => {
      const on = !cheats.get(f);
      cheats.set(f, on);
      return on;
    };

    const piedpiper = () => {
      const on = toggle('piedpiper');
      sfx.play(on ? 'confirm' : 'off');
      if (on) say('Middle-out compression enabled', 'Weissman score: 5.2 · type it again to switch back');
      else say('Pied Piper mode off', 'Back to the usual colours');
    };
    return [
      {
        keys: word('piedpiper'),
        masked: 'p•••••••r',
        teaser: 'Middle-out, all the way down',
        run: piedpiper,
      },
      {
        keys: KONAMI,
        masked: '↑↑↓↓ ←→←→ • •',
        teaser: 'The classic. Same as above',
        run: piedpiper,
      },
      {
        keys: word('hotdog'),
        masked: 'h••••g',
        teaser: 'Is it, though?',
        run: () => {
          sfx.play('buzz');
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const found = [...document.querySelectorAll<HTMLElement>('.gta img, .gta video')]
            .map((el) => el.getBoundingClientRect())
            .filter((r) => r.width * r.height > 2500 && r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw)
            .map((r, i) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, id: i }));
          setStamps(found);
          setTimeout(() => setStamps(null), 5000);
        },
      },
      {
        keys: word('gilfoyle'),
        masked: 'g••••••e',
        teaser: 'Honest statuses. Brutally honest',
        run: () => {
          const on = toggle('gilfoyle');
          sfx.play(on ? 'alert' : 'off');
          if (on) say('Son of Anton has taken over', 'Colour is a distraction. Statuses are honest now');
          else say('Gilfoyle mode off', 'Statuses are polite again');
        },
      },
      {
        keys: word('hooli'),
        masked: 'h•••i',
        teaser: 'Corporate synergy',
        run: () => {
          const on = toggle('hooli');
          sfx.play(on ? 'confirm' : 'off');
          if (on) say('Welcome to Hooli', 'This portfolio has been acquired. Making the world a better place™');
          else say('You quit Hooli', 'Good call');
        },
      },
      {
        keys: word('bachmanity'),
        masked: 'b••••••••y',
        teaser: 'Luau on a burn rate',
        run: () => {
          const on = toggle('bachmanity');
          sfx.play(on ? 'luau' : 'off');
          if (on) say('Welcome to Bachmanity', 'Tiki torches lit. Funding not guaranteed');
          else say('Bachmanity dissolved', 'The money ran out. It always does');
        },
      },
      {
        keys: word('sudo hire nuwan'),
        masked: 's••• h••• n••••',
        teaser: 'With great power…',
        run: () => {
          sfx.play('confirm');
          SUDO_LINES.forEach((_, i) => setTimeout(() => setSudo(i + 1), 120 + i * 420));
          setTimeout(
            () => {
              setSudo(0);
              navigate('/contact');
              // Draw the eye to the hire card once Contact has rendered.
              setTimeout(() => document.querySelector('.hire')?.classList.add('flash'), 350);
              setTimeout(() => document.querySelector('.hire')?.classList.remove('flash'), 2600);
            },
            120 + SUDO_LINES.length * 420 + 700,
          );
        },
      },
      {
        // Vice City's "women follow you" cheat, recast for a hiring site.
        keys: word('chickmagnet'),
        masked: 'c•••••••••t',
        teaser: 'Irresistible. Professionally',
        run: () => {
          sfx.play('confirm');
          setMagnet(Date.now());
        },
      },
      {
        keys: word('motherload'),
        masked: 'm••••••••d',
        teaser: 'Infinite experience. Briefly',
        run: () => {
          sfx.play('confirm');
          cheats.set('motherload', true);
          navigate('/skills');
          say('Motherload!', 'Every skill: 100 projects');
          setTimeout(() => {
            cheats.set('motherload', false);
            say('Just kidding', 'Those are the real numbers');
          }, 4500);
        },
      },
      {
        keys: ['?'],
        masked: '?',
        teaser: 'This list',
        run: () => setHelp(true),
      },
      {
        keys: word('/help'),
        masked: '/help',
        teaser: 'Also this list',
        run: () => setHelp(true),
      },
    ];
  }, [navigate]);
  const listRef = useRef(list);
  useEffect(() => {
    listRef.current = list;
  }, [list]);

  useEffect(() => {
    cheats.restore();
    console.log(`%c${BANNER}`, 'color:#ff3d8b;font-weight:700');
    console.log(
      "%cHi, fellow developer 👋 I'm Nuwan, a full-stack engineer open to Software Engineer roles.\n" +
        'Say hello: nuwansalawatta@gmail.com · linkedin.com/in/nsa94\n' +
        'Psst… there are cheats on this site. Press ? to list them.',
      'color:#3ce0e8;font-size:13px',
    );

    let typed: string[] = [];
    let echo: string[] = [];
    let soundBefore = sfx.enabled;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      // Some keyboard layouts report Shift+/ by code only.
      const key = e.code === 'Slash' && e.shiftKey ? '?' : e.key.toLowerCase();
      if (key.length > 1 && !glyph[key]) return; // Shift, Tab, F-keys...
      // We run before the menu's own key handler, so this is the state before M toggles it.
      if (key === 'm') soundBefore = sfx.enabled;

      typed = [...typed, key].slice(-16);
      echo = [...echo, key].slice(-16);

      // Longest cheat prefix the last keys spell, if any.
      let match: { cheat: Cheat; n: number } | null = null;
      for (const cheat of listRef.current) {
        const min = cheat.keys.length === 1 ? 1 : 2;
        for (let n = cheat.keys.length; n >= min; n--) {
          if (n <= (match?.n ?? 0)) break;
          if (cheat.keys.slice(0, n).every((k, i) => typed[typed.length - n + i] === k)) {
            match = { cheat, n };
            break;
          }
        }
      }

      // Halfway through a cheat, keep its keys from also driving the menu
      // (E switches tabs, arrows flip projects, M toggles sound).
      if (match && match.n >= 3) e.stopImmediatePropagation();
      if (match && key === ' ') e.preventDefault(); // no page scroll mid-cheat
      // "motherload" starts with M, which already toggled sound: undo that.
      if (match?.n === 2 && match.cheat.keys[0] === 'm' && sfx.enabled !== soundBefore) sfx.setEnabled(soundBefore);

      clearTimeout(idle.current);
      if (match && match.n === match.cheat.keys.length) {
        typed = [];
        echo = [];
        setLine({ typed: match.cheat.keys.map(show), hint: [], done: true });
        match.cheat.run();
      } else {
        setLine({ typed: echo.map(show), hint: match ? match.cheat.keys.slice(match.n).map(show) : [] });
      }
      idle.current = setTimeout(() => {
        echo = [];
        setLine(null);
      }, IDLE_MS);
    };

    // Five quick clicks on the header avatar: wanted level.
    let clicks: number[] = [];
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.brand img')) return;
      const now = Date.now();
      clicks = [...clicks.filter((t) => now - t < 2000), now];
      if (clicks.length >= 5) {
        clicks = [];
        sfx.play('alert');
        setWanted(true);
        setTimeout(() => setWanted(false), 6000);
      }
    };

    window.addEventListener('keydown', onKey, true);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.removeEventListener('click', onClick, true);
      clearTimeout(idle.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Esc closes the help list instead of leaving the screen.
  useEffect(() => {
    if (!help) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setHelp(false);
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [help]);

  let overlay: ReactNode = null;
  if (sudo)
    overlay = (
      <div className="sudo-term" role="status">
        {SUDO_LINES.slice(0, sudo).map((l, i) => (
          <div key={i} className={i === 0 ? 'cmd' : l.startsWith('Access') ? 'ok' : ''}>
            {l}
          </div>
        ))}
        <i className="caret" />
      </div>
    );
  else if (help)
    overlay = (
      <div className="cheat-help" role="dialog" aria-label="Cheat codes" onClick={() => setHelp(false)}>
        <div className="box" onClick={(e) => e.stopPropagation()}>
          <h3>Cheat codes</h3>
          <p>Type them anywhere. No spoilers.</p>
          <ul>
            {list
              .filter((c) => c.keys[0] !== '?' && c.masked !== '/help')
              .map((c) => (
                <li key={c.masked}>
                  <code>{c.masked}</code>
                  <span>{c.teaser}</span>
                </li>
              ))}
            <li>
              <code>🖱 × 5</code>
              <span>My face, top left. Keep clicking</span>
            </li>
          </ul>
          <button onClick={() => setHelp(false)}>Close · Esc</button>
        </div>
      </div>
    );

  return (
    <>
      {mode === 'gilfoyle' && <AntonStatus />}
      {mode === 'hooli' && (
        <div className="hooli-banner" aria-hidden>
          <span>
            Hooli · Making the world a better place · Now with 30% more synergy · Hooli XYZ: moonshots, mostly · Your
            data is safe with us (terms apply) · Hooli · Making the world a better place
          </span>
        </div>
      )}
      {mode === 'bachmanity' && <Bachmanity />}
      {line && (
        <div className={`cheat-line ${line.done ? 'done' : ''}`} aria-hidden>
          <span className="prompt">
            {mode === 'gilfoyle'
              ? 'gilfoyle@anton:~$'
              : mode === 'hooli'
                ? 'hooli-os>'
                : mode === 'bachmanity'
                  ? 'erlich@bachmanity:~$'
                  : '>'}
          </span>
          <span className="text">
            {joined(line.typed)}
            {!line.done && <i className="caret" />}
            {line.hint.length > 0 && (
              <span className="hint">{spaced(line.hint) ? ` ${joined(line.hint)}` : joined(line.hint)}</span>
            )}
          </span>
          {line.done && <span className="ok">✓ cheat activated</span>}
        </div>
      )}
      {stamps && (
        <div className="hotdog" aria-live="polite">
          {stamps.map((s) => (
            <span key={s.id} className="stamp" style={{ left: s.x, top: s.y }}>
              Not hotdog
            </span>
          ))}
          <div className="seefood">
            <b>SeeFood</b> scanned {stamps.length} image{stamps.length === 1 ? '' : 's'}: 0 hotdogs found
          </div>
        </div>
      )}
      {magnet > 0 && <Magnet key={`magnet-${magnet}`} onDone={() => setMagnet(0)} />}
      {wanted && (
        <div className="wanted" role="status">
          <span className="stars" aria-hidden>
            ★★★★★
          </span>
          <b>Wanted level 5</b>
          <small>Recruiters are in pursuit</small>
        </div>
      )}
      {overlay}
      {toast && (
        <div key={`toast-${toast.id}`} className="pp-toast" role="status">
          <b>{toast.title}</b>
          <small>{toast.sub}</small>
        </div>
      )}
    </>
  );
}

// Gilfoyle mode: a live status chip for Anton, the server in the closet.
// The temperature drifts up; past 80°C Son of Anton "optimises" it back down.
// Like Gilfoyle's own setup, it watches the Bitcoin price and sounds the alarm
// when it drops.
const BTC_URL = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true';
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

function AntonStatus() {
  const [temp, setTemp] = useState(41);
  const [btc, setBtc] = useState<{ price: number; change: number; falling: boolean } | null>(null);

  useEffect(() => {
    const t = setInterval(() => setTemp((c) => (c >= 84 ? 38 : c + Math.round(Math.random() * 3))), 1500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let last: number | null = null;
    let stop = false;
    const poll = async () => {
      try {
        const res = await fetch(BTC_URL);
        const data = (await res.json()) as { bitcoin: { usd: number; usd_24h_change: number } };
        if (stop) return;
        const { usd: price, usd_24h_change: change } = data.bitcoin;
        // Alarm on a drop since the last check, or straight away mid-crash.
        const falling = last === null ? change <= -5 : price < last;
        if (falling) sfx.play('alert');
        last = price;
        setBtc({ price, change, falling });
      } catch {
        // Offline or rate-limited: Anton just doesn't show the price.
      }
    };
    void poll();
    const t = setInterval(poll, 60_000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, []);

  const hot = temp >= 75;
  const down = btc && btc.change < 0;
  return (
    <div className={`anton ${hot ? 'hot' : ''}`} role="status" aria-label={`Anton server, ${temp} degrees`}>
      <i aria-hidden />
      <span>
        <b>Anton</b> online · {temp}°C
      </span>
      <small>{hot ? 'Son of Anton is optimising the fans…' : 'Built by Son of Anton'}</small>
      {btc && (
        <>
          <span className={`btc ${down ? 'down' : 'up'}`}>
            ₿ {usd.format(btc.price)} {down ? '▼' : '▲'} {Math.abs(btc.change).toFixed(1)}% 24h
          </span>
          <small>
            {btc.change <= -10
              ? 'Crashing. Gilfoyle saw this coming'
              : btc.falling
                ? 'Dropping. The alarm is working as intended'
                : down
                  ? 'Down. Unsurprising'
                  : 'Up. Suspicious'}
          </small>
        </>
      )}
    </div>
  );
}

// Bachmanity mode: carved tiki heads with torches on either side of the
// screen, and a burn-rate chip that spends the funding faster than it should.
const RAISED = 20_000_000;

function TikiHead({ variant }: { variant: number }) {
  // Three original carvings: tall brow, round eyes, wide grin; plus a torch.
  const eyes =
    variant === 1 ? (
      <>
        <circle cx="34" cy="62" r="9" />
        <circle cx="66" cy="62" r="9" />
      </>
    ) : (
      <>
        <ellipse cx="33" cy="62" rx="12" ry="7" />
        <ellipse cx="67" cy="62" rx="12" ry="7" />
      </>
    );
  return (
    <svg className="tiki-head" viewBox="0 0 100 190" aria-hidden>
      <g className="torch">
        <path className="flame" d="M50 4c10 12 14 20 6 32-2-6-6-8-6-8s-2 6-8 10c-6-12 0-22 8-34z" />
        <rect x="44" y="34" width="12" height="10" rx="2" className="bowl" />
      </g>
      <path className="wood" d="M16 52c0-14 10-20 34-20s34 6 34 20v118c0 10-6 16-16 16H32c-10 0-16-6-16-16z" />
      <path className="carve" d="M18 50h64M22 80q28 10 56 0" />
      <path className="brow" d="M20 50q14-6 30 2 16-8 30-2v8q-14-4-30 4-16-8-30-4z" />
      <g className="eye">{eyes}</g>
      <path className="nose" d="M44 70l6 24 6-24" />
      <path
        className="mouth"
        d={variant === 2 ? 'M24 108q26 28 52 0v18q-26 20-52 0z' : 'M26 106h48v26c0 6-4 10-10 10H36c-6 0-10-4-10-10z'}
      />
      <path className="teeth" d="M30 112h40M38 112v14M50 112v16M62 112v14" />
      <path className="carve" d="M24 156h52M24 166l8-8 8 8 8-8 8 8 8-8 8 8 8-8" />
    </svg>
  );
}

function Bachmanity() {
  const [spent, setSpent] = useState(0);
  // The tiki heads stand in the empty middle of the menu footer.
  const [footer] = useState(() => document.querySelector<HTMLElement>('.gta footer.hints'));
  useEffect(() => {
    const t = setInterval(
      () => setSpent((s) => Math.min(RAISED, s + 18_000 + Math.round(Math.random() * 60_000))),
      120,
    );
    return () => clearInterval(t);
  }, []);
  const broke = spent >= RAISED;
  // Broke for a few seconds, then somehow raise again.
  useEffect(() => {
    if (!broke) return;
    const t = setTimeout(() => setSpent(0), 4000);
    return () => clearTimeout(t);
  }, [broke]);
  return (
    <>
      {footer &&
        createPortal(
          <div className="tiki" aria-hidden>
            <TikiHead variant={0} />
            <TikiHead variant={1} />
            <TikiHead variant={2} />
            <TikiHead variant={1} />
          </div>,
          footer,
        )}
      <div className={`burn ${broke ? 'broke' : ''}`} role="status">
        <span>
          🌺 <b>Bachmanity</b> burn rate
        </span>
        <span className="spent">{usd.format(spent)} spent</span>
        <small>
          {broke
            ? 'Out of money. Throwing one more party'
            : spent > RAISED * 0.75
              ? 'Runway: one luau left'
              : 'Mostly on tiki torches'}
        </small>
      </div>
    </>
  );
}

// chickmagnet: my phone slides up and won't stop ringing. Recruiters call
// one after another; answer (hear the pitch) or decline, and anything left
// ringing goes to missed calls. Ends on the missed-call log.
const CALLS: { name: string; from: string; pitch: string }[] = [
  { name: 'Talent Partner', from: 'Stealth startup', pitch: "Exciting opportunity. Can't say what" },
  { name: 'Unknown', from: 'No caller ID', pitch: 'Are you open to new roles?' },
  { name: 'HR – URGENT', from: 'Fintech', pitch: 'We needed someone yesterday' },
  { name: 'Headhunter', from: 'Agency', pitch: 'Client is confidential. So is the salary' },
  { name: 'Founder', from: 'AI x Web3', pitch: 'Equity only. Huge upside' },
  { name: 'Hiring Manager', from: 'Big Tech', pitch: 'Saw your GitHub. Quick call?' },
];
const RING_MS = 1700;
const TALK_MS = 1900;
const LOG_MS = 2800;
const initials = (name: string) =>
  name
    .replace(/[^A-Za-z ]/g, '')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

function Magnet({ onDone }: { onDone: () => void }) {
  const [call, setCall] = useState(0);
  const [phase, setPhase] = useState<'ring' | 'talk' | 'log' | 'away'>('ring');
  const [missed, setMissed] = useState<number[]>([]);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  const next = () => {
    if (call + 1 < CALLS.length) {
      setCall(call + 1);
      setPhase('ring');
    } else setPhase('log');
  };

  // Each phase moves itself on after a while.
  useEffect(() => {
    if (phase === 'ring') {
      sfx.play('ring');
      const again = setTimeout(() => sfx.play('ring'), 850);
      const t = setTimeout(() => {
        setMissed((m) => [...m, call]);
        next();
      }, RING_MS);
      return () => {
        clearTimeout(again);
        clearTimeout(t);
      };
    }
    const t = setTimeout(
      phase === 'talk' ? next : phase === 'log' ? () => setPhase('away') : () => done.current(),
      phase === 'talk' ? TALK_MS : phase === 'log' ? LOG_MS : 400,
    );
    return () => clearTimeout(t);
    // next() only reads call, which is a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call, phase]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setPhase('away');
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, []);

  const c = CALLS[call];
  return (
    <div className={`phone ${phase}`} role="dialog" aria-label="Incoming calls">
      <div className="bar">
        <span>{formatMyTime(new Date(), { hour: 'numeric', minute: '2-digit' })}</span>
        <span className="sig" aria-hidden>
          ▂▄▆ ▮
        </span>
      </div>
      {phase === 'log' || phase === 'away' ? (
        <div className="log">
          <b>{missed.length} missed calls</b>
          <ul>
            {missed.map((i) => (
              <li key={i}>
                <span className="av">{initials(CALLS[i].name)}</span>
                <span>
                  {CALLS[i].name}
                  <small>{CALLS[i].from}</small>
                </span>
              </li>
            ))}
          </ul>
          <small className="foot">Recruiter magnet: still on</small>
        </div>
      ) : (
        <div key={call} className="call">
          <small className="state">{phase === 'ring' ? 'Incoming call…' : 'Connected · 00:0' + (call + 1)}</small>
          <span className="av big">{initials(c.name)}</span>
          <b>{c.name}</b>
          <small>{c.from}</small>
          {phase === 'talk' && <p className="pitch">“{c.pitch}”</p>}
          {phase === 'ring' && (
            <div className="actions">
              <button className="no" onClick={next} aria-label="Decline">
                ✕
              </button>
              <button className="yes" onClick={() => setPhase('talk')} aria-label="Answer">
                ✆
              </button>
            </div>
          )}
          {missed.length > 0 && <span className="missed">{missed.length} missed</span>}
        </div>
      )}
    </div>
  );
}
