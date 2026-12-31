import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Lock, Undo2 } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { cheats, type Flag } from '@/lib/cheats';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';
import { OPEN_CHEATS, PauseHeader } from './Achievements';
import { useMode } from '@/lib/modes';
import { formatMyTime } from '@/lib/mytime';
import { progress, useFound } from '@/lib/progress';
import { projectList, projectSlug } from '@/data/projects';
import { hash } from '@/lib/hash';
import { code, secret, type Code } from '@/lib/secret';

// Easter eggs. Typed anywhere on the site (keys echo in a small terminal
// line), plus a click egg on the header avatar. Mostly Silicon Valley nods.
// The codes only exist as fingerprints in the build (see lib/secret.ts), so
// they can't be read out of the shipped JavaScript.

type Toast = { title: string; sub: string; id: number };
type Stamp = { x: number; y: number; id: number };

type Cheat = {
  code: Code;
  // Counts towards the found counter (the help entries don't).
  collect?: boolean;
  // The cheat that switches every mode off (also bound to Shift+Esc).
  reset?: boolean;
  // For the ? help list: the name with most letters hidden, and a teaser.
  masked: string;
  teaser: string;
  run: () => void;
};

const IDLE_MS = 1800;
// Keys as single characters (what the codes are made of).
const glyph: Record<string, string> = { arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' };
// Arrows read better spaced out; letters run together.
const joined = (keys: string[]) => (keys.some((k) => /[↑↓←→]/.test(k)) ? keys.join(' ') : keys.join(''));
const idOf = (c: Code) => String(c.h);
// Menu shortcuts a cheat can contain: Q and E switch tabs, M toggles sound.
const MENU_KEYS = new Set(['q', 'e', 'm']);

const SUDO_LINES = [
  secret`$ sudo hire nuwan`,
  '[sudo] password for recruiter: ********',
  'Checking references........ ok',
  'Verifying 5+ yrs Java, Spring Boot, React... ok',
  'Availability: now. Remote: yes. Singapore: EP sponsorship required.',
  'Access granted. Opening contact details…',
];

const BANNER = String.raw`
                                          _
  _ __  _   ___      ____ _ _ __       __| | _____   __
 | '_ \| | | \ \ /\ / / _' | '_ \     / _' |/ _ \ \ / /
 | | | | |_| |\ V  V / (_| | | | | _ | (_| |  __/\ V /
 |_| |_|\__,_| \_/\_/ \__,_|_| |_|(_) \__,_|\___| \_/
`;

// Collectibles: every cheat with an id, plus the avatar click egg.
const TOTAL = 11;
const SCREENS = ['/', '/skills', '/experience', '/education', '/projects', '/contact'];
const MODE_NAMES: Partial<Record<Flag, string>> = {
  middleout: secret`Pied Piper`,
  anton: secret`Gilfoyle`,
  synergy: secret`Hooli`,
  tiki: secret`Bachmanity`,
};

const CASE_STUDIES = projectList().map((p) => `/projects/${projectSlug(p)}`);

export function Cheats() {
  const navigate = useNavigate();
  const mode = useMode();
  const [toast, setToast] = useState<Toast | null>(null);
  const [line, setLine] = useState<{ typed: string[]; done?: boolean } | null>(null);
  const [stamps, setStamps] = useState<Stamp[] | null>(null);
  const [sudo, setSudo] = useState(0); // lines of the sudo transcript shown
  const [help, setHelp] = useState(false);
  const [banner, setBanner] = useState<{ title: string; sub: string; note: string; id: number } | null>(null);
  const { found, names } = useFound();
  const { pathname } = useLocation();
  const [wanted, setWanted] = useState(false);
  const [magnet, setMagnet] = useState(0); // id of the current run, 0 when off
  const idle = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The closures only use state setters and navigate, so this is built once.
  const list = useMemo<Cheat[]>(() => {
    // Name of the mode a switch just replaced, mentioned in the next toast.
    const left: { name?: string } = {};
    const say = (title: string, sub: string) => {
      setToast({ title, sub: left.name ? `${left.name} mode off · ${sub}` : sub, id: Date.now() });
      left.name = undefined;
    };
    // Modes don't stack: turning one on switches the current one off first.
    const toggle = (f: Flag) => {
      const on = !cheats.get(f);
      const prev = cheats.active();
      if (on && prev && prev !== f) {
        cheats.set(prev, false);
        left.name = MODE_NAMES[prev];
      }
      cheats.set(f, on);
      return on;
    };

    const piedpiper = () => {
      const on = toggle('middleout');
      sfx.play(on ? 'confirm' : 'off');
      if (on) say('Middle-out compression enabled', 'Weissman score: 5.2 · type it again to switch back');
      else say(secret`Pied Piper mode off`, 'Back to the usual colours');
    };
    return [
      {
        code: code`piedpiper`,
        collect: true,
        masked: 'p•••••••r',
        teaser: 'Middle-out, all the way down',
        run: piedpiper,
      },
      {
        code: code`↑↑↓↓←→←→ba`,
        collect: true,
        masked: '↑↑↓↓ ←→←→ • •',
        teaser: 'The classic. Same as above',
        run: piedpiper,
      },
      {
        code: code`hotdog`,
        collect: true,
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
        code: code`gilfoyle`,
        collect: true,
        masked: 'g••••••e',
        teaser: 'Honest statuses. Brutally honest',
        run: () => {
          const on = toggle('anton');
          sfx.play(on ? 'alert' : 'off');
          if (on) say('Son of Anton has taken over', 'Colour is a distraction. Statuses are honest now');
          else say(secret`Gilfoyle mode off`, 'Statuses are polite again');
        },
      },
      {
        code: code`hooli`,
        collect: true,
        masked: 'h•••i',
        teaser: 'Corporate synergy',
        run: () => {
          const on = toggle('synergy');
          sfx.play(on ? 'confirm' : 'off');
          if (on) say(secret`Welcome to Hooli`, 'This portfolio has been acquired. Making the world a better place™');
          else say(secret`You quit Hooli`, 'Good call');
        },
      },
      {
        code: code`bachmanity`,
        collect: true,
        masked: 'b••••••••y',
        teaser: 'Luau on a burn rate',
        run: () => {
          const on = toggle('tiki');
          sfx.play(on ? 'luau' : 'off');
          if (on) say(secret`Welcome to Bachmanity`, 'Tiki torches lit. Funding not guaranteed');
          else say(secret`Bachmanity dissolved`, 'The money ran out. It always does');
        },
      },
      {
        code: code`sudo hire nuwan`,
        collect: true,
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
        code: code`chickmagnet`,
        collect: true,
        masked: 'c•••••••••t',
        teaser: 'Irresistible. Professionally',
        run: () => {
          sfx.play('confirm');
          setMagnet(Date.now());
        },
      },
      {
        code: code`trescomas`,
        collect: true,
        masked: 't•••••••s',
        teaser: 'Real money',
        run: () => {
          sfx.play('pop');
          cheats.set('rich', true);
          navigate('/');
          say(secret`Tres Comas`, 'Real money has three commas');
          setTimeout(() => cheats.set('rich', false), 5000);
        },
      },
      {
        code: code`motherload`,
        collect: true,
        masked: 'm••••••••d',
        teaser: 'Infinite experience. Briefly',
        run: () => {
          sfx.play('confirm');
          cheats.set('maxed', true);
          navigate('/skills');
          say(secret`Motherload!`, 'Every skill: 100 projects');
          setTimeout(() => {
            cheats.set('maxed', false);
            say('Just kidding', 'Those are the real numbers');
          }, 4500);
        },
      },
      {
        code: code`pivot`,
        reset: true,
        masked: 'pivot',
        teaser: 'Back to normal. Clears every mode',
        run: () => {
          const n = cheats.clear();
          track('pivot', { cleared: String(n) });
          sfx.play('off');
          if (n) say('We’re pivoting', 'Every mode off. Back to the usual site');
          else say('Nothing to pivot from', 'No modes are on');
        },
      },
      {
        code: code`?`,
        masked: '?',
        teaser: 'This list',
        run: () => setHelp(true),
      },
      {
        code: code`/help`,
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

    // Keys typed in a row (reset when typing pauses), as single characters.
    let typed: string[] = [];
    let soundBefore = sfx.enabled;
    // Records a found cheat (by fingerprint, with its name as typed); finding
    // the last one earns a 100% banner once the cheat's own effect has had its
    // moment.
    const collect = (id: string, name: string) => {
      if (!progress.find(id, name) || progress.found.length < TOTAL || !progress.once('all-cheats')) return;
      setTimeout(() => {
        sfx.play('mission');
        setBanner({
          title: '100% completion',
          sub: 'Every cheat found',
          note: 'You might be the first',
          id: Date.now(),
        });
      }, 3600);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      // Some keyboard layouts report Shift+/ by code only.
      const raw = e.code === 'Slash' && e.shiftKey ? '?' : e.key.toLowerCase();
      const key = glyph[raw] ?? raw;
      if (e.key === 'Escape' && e.shiftKey) {
        e.stopImmediatePropagation(); // don't also go Back
        listRef.current.find((c) => c.reset)?.run();
        return;
      }
      if (key.length > 1) return; // Shift, Tab, Escape, F-keys...

      // Without the codes in hand we can't tell a cheat from other typing, so
      // treat any run of keys as typing: from the third key on, Q/E/M stop
      // driving the menu and space stops scrolling the page. A run that began
      // with M has already toggled sound; put it back.
      const run = typed.length;
      if (run === 0) soundBefore = sfx.enabled;
      if (run >= 2 && MENU_KEYS.has(key)) e.stopImmediatePropagation();
      if (run >= 1 && key === ' ') e.preventDefault();
      if (run === 2 && typed[0] === 'm' && sfx.enabled !== soundBefore) sfx.setEnabled(soundBefore);

      typed = [...typed, key].slice(-24);
      clearTimeout(idle.current);
      const hit = listRef.current.find(
        (c) => typed.length >= c.code.n && hash(typed.slice(-c.code.n).join('')) === c.code.h,
      );
      if (hit) {
        const name = typed.slice(-hit.code.n);
        typed = [];
        setLine({ typed: name, done: true });
        hit.run();
        if (hit.collect) collect(idOf(hit.code), joined(name));
      } else {
        setLine({ typed });
      }
      idle.current = setTimeout(() => {
        typed = [];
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
        collect('wanted', '🖱 × 5');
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

  // In synergy mode the header logo text comes from here (scrambled in the
  // build) rather than from the stylesheet.
  useEffect(() => {
    const root = document.documentElement.style;
    if (mode === 'synergy') root.setProperty('--brand-alt', JSON.stringify(secret`hooli`));
    else root.removeProperty('--brand-alt');
  }, [mode]);

  // Mission passed: every screen visited; 100% once every case study is read.
  useEffect(() => {
    progress.visit(pathname);
    let earned: { title: string; sub: string; note: string } | null = null;
    if (progress.visited(SCREENS) && progress.once('mission'))
      earned = { title: 'Mission passed!', sub: 'Respect +', note: 'Every screen explored' };
    else if (progress.visited(CASE_STUDIES) && progress.once('case-studies'))
      earned = { title: 'Case closed', sub: 'Respect ++', note: 'Every case study read' };
    if (!earned) return;
    const won = earned;
    const t = setTimeout(() => {
      sfx.play('mission');
      setBanner({ ...won, id: Date.now() });
    }, 700);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(null), 4800);
    return () => clearTimeout(t);
  }, [banner]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // The trophies page's tab opens this list.
  useEffect(() => {
    const show = () => setHelp(true);
    window.addEventListener(OPEN_CHEATS, show);
    return () => window.removeEventListener(OPEN_CHEATS, show);
  }, []);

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
  else if (help) {
    const got =
      list.filter((c) => c.collect && found.includes(idOf(c.code))).length + (found.includes('wanted') ? 1 : 0);
    const pct = Math.min(got, TOTAL) / TOTAL;
    overlay = (
      <div className="pause" role="dialog" aria-modal="true" aria-label="Cheat codes" onClick={() => setHelp(false)}>
        <div className="box" onClick={(e) => e.stopPropagation()}>
          <PauseHeader active="cheats" onClose={() => setHelp(false)} />
          <div className="pause-body">
            <div className="meter">
              <div className="meter-top">
                <b>
                  {Math.min(got, TOTAL)} <small>of {TOTAL} found</small>
                </b>
                {got >= TOTAL ? <span className="full">100%</span> : <span>{Math.round(pct * 100)}%</span>}
              </div>
              <div className="track">
                <i style={{ width: `${pct * 100}%` }} />
              </div>
              <p>Type a code anywhere on the site. Found ones show their name.</p>
            </div>
            <ul>
              {list
                .filter((c) => c.collect)
                .map((c, n) => {
                  const id = idOf(c.code);
                  const has = found.includes(id);
                  return (
                    <li key={c.masked} className={has ? 'got' : ''} style={{ '--i': n } as CSSProperties}>
                      <span className="ico">{has ? <Check size={16} /> : <Lock size={15} />}</span>
                      <span className="txt">
                        <code>{has ? (names[id] ?? c.masked) : c.masked}</code>
                        <small>{c.teaser}</small>
                      </span>
                    </li>
                  );
                })}
              <li className={found.includes('wanted') ? 'got' : ''} style={{ '--i': 10 } as CSSProperties}>
                <span className="ico">{found.includes('wanted') ? <Check size={16} /> : <Lock size={15} />}</span>
                <span className="txt">
                  <code>🖱 × 5</code>
                  <small>My face, top left. Keep clicking</small>
                </span>
              </li>
            </ul>
            <section>
              <h4>Handy</h4>
              <ul>
                <li className="util">
                  <span className="ico">
                    <Undo2 size={15} />
                  </span>
                  <span className="txt">
                    <code>pivot</code>
                    <small>
                      Clears every mode · or <kbd>Shift</kbd>+<kbd>Esc</kbd>
                    </small>
                  </span>
                </li>
              </ul>
            </section>
            <p className="pause-foot">
              <kbd>Esc</kbd> to close
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {mode === 'anton' && <AntonStatus />}
      {mode === 'synergy' && (
        <div className="synergy-banner" aria-hidden>
          <span>
            {secret`Hooli · Making the world a better place · Now with 30% more synergy · Hooli XYZ: moonshots, mostly · Your data is safe with us (terms apply) · Hooli · Making the world a better place`}
          </span>
        </div>
      )}
      {mode === 'tiki' && <Bachmanity />}
      {line && (
        <div className={`cheat-line ${line.done ? 'done' : ''}`} aria-hidden>
          <span className="prompt">
            {mode === 'anton'
              ? 'root@anton:~$'
              : mode === 'synergy'
                ? secret`hooli-os>`
                : mode === 'tiki'
                  ? secret`erlich@bachmanity:~$`
                  : '>'}
          </span>
          <span className="text">
            {joined(line.typed)}
            {!line.done && <i className="caret" />}
          </span>
          {line.done && <span className="ok">✓ cheat activated</span>}
        </div>
      )}
      {stamps && (
        <div className="scan-stamps" aria-live="polite">
          {stamps.map((s) => (
            <span key={s.id} className="stamp" style={{ left: s.x, top: s.y }}>
              {secret`Not hotdog`}
            </span>
          ))}
          <div className="seefood">
            <b>SeeFood</b> scanned {stamps.length} image{stamps.length === 1 ? '' : 's'}: {secret`0 hotdogs found`}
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
      {banner && (
        <div key={`banner-${banner.id}`} className="mission-banner" role="status">
          <b>{banner.title}</b>
          <span>{banner.sub}</span>
          <small>{banner.note}</small>
        </div>
      )}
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
              ? secret`Crashing. Gilfoyle saw this coming`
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
          🌺 <b>{secret`Bachmanity`}</b> burn rate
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
