import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Power, Radio as RadioIcon } from 'lucide-react';
import { radio } from '@/lib/radio';

// Original station emblems in the style of in-game radio logos.
function RadioLogo({ id, size = 36 }: { id: string; size?: number }) {
  return (
    <svg className="rlogo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {id === 'midnight' && (
        <>
          <defs>
            <linearGradient id="rl-sun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd23d" />
              <stop offset="1" stopColor="#ff1f7a" />
            </linearGradient>
            <clipPath id="rl-clip">
              <circle cx="32" cy="32" r="30" />
            </clipPath>
          </defs>
          <circle cx="32" cy="32" r="30" fill="#1b0f3d" />
          <g clipPath="url(#rl-clip)">
            <circle cx="32" cy="30" r="17" fill="url(#rl-sun)" />
            <path d="M0 33h64M0 38h64M0 43h64" stroke="#1b0f3d" strokeWidth="2.4" />
            <path d="M0 50h64v14H0z" fill="#7b2ff7" />
            <path d="M0 50h64" stroke="#3ce0e8" strokeWidth="2" />
          </g>
          <circle cx="32" cy="32" r="30" fill="none" stroke="#3ce0e8" strokeWidth="2.5" />
        </>
      )}
      {id === 'colombo' && (
        <>
          <circle cx="32" cy="32" r="30" fill="#ffb347" />
          <circle cx="32" cy="32" r="23" fill="#2a1a33" />
          <circle cx="32" cy="32" r="18" fill="none" stroke="#4a3550" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="13" fill="none" stroke="#4a3550" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="8" fill="#ff6f61" />
          <circle cx="32" cy="32" r="2" fill="#2a1a33" />
          <path
            d="M14 14a26 26 0 0 1 14-6"
            stroke="#fff"
            strokeOpacity=".5"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      {id === 'deepstack' && (
        <>
          <circle cx="32" cy="32" r="30" fill="#0c1f2e" />
          <path d="M32 14 12 24l20 10 20-10z" fill="#3ce0e8" />
          <path d="m12 32 20 10 20-10" fill="none" stroke="#3ce0e8" strokeWidth="3.2" strokeLinejoin="round" />
          <path d="m12 40 20 10 20-10" fill="none" stroke="#7b2ff7" strokeWidth="3.2" strokeLinejoin="round" />
          <circle cx="32" cy="32" r="30" fill="none" stroke="#3ce0e8" strokeWidth="2.5" />
        </>
      )}
    </svg>
  );
}

// Spin the wheel one slot: Off, then each station, wrapping round.
function spin(dir: 1 | -1) {
  const { playing, index } = radio.state;
  const n = radio.stations.length + 1;
  const next = ((playing ? index + 1 : 0) + dir + n) % n;
  if (next === 0) radio.stop();
  else radio.play(next - 1);
}

const useRadio = () => useSyncExternalStore(radio.subscribe, () => radio.state);

// Footer button plus a small player: three generated stations, play/pause,
// previous/next and volume. Nothing plays until it's switched on.
export function Radio() {
  const s = useRadio();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const station = radio.stations[s.index];

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    // Esc closes the player instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        spin(e.key === 'ArrowRight' ? 1 : -1);
        return;
      }
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
    };
    // The mouse wheel changes channel while the pointer is over the player.
    let last = 0;
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = Date.now();
      if (now - last < 220 || Math.abs(e.deltaY) < 4) return;
      last = now;
      spin(e.deltaY > 0 ? 1 : -1);
    };
    const box = ref.current;
    box?.addEventListener('wheel', wheel, { passive: false });
    document.addEventListener('mousedown', away);
    window.addEventListener('keydown', esc, true);
    return () => {
      box?.removeEventListener('wheel', wheel);
      document.removeEventListener('mousedown', away);
      window.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  return (
    <div className="radio" ref={ref}>
      <button
        type="button"
        className={`radio-btn ${s.playing ? 'on' : ''}`}
        data-sfx="none"
        title="Music is generated live in your browser"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {s.playing ? <RadioLogo id={station.id} size={22} /> : <RadioIcon size={15} />}
        {s.playing ? station.name : 'Radio'}
        {s.playing && (
          <span className="eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
      {open && (
        <div className="radio-pop" role="dialog" aria-label="Radio">
          <div className="rwheel" role="radiogroup" aria-label="Stations">
            <button
              type="button"
              role="radio"
              aria-checked={!s.playing}
              aria-label="Radio off"
              data-sfx="none"
              className={`rslot ${!s.playing ? 'cur' : ''}`}
              onClick={() => radio.stop()}
            >
              <span className="rlogo off">
                <Power size={22} />
              </span>
            </button>
            {radio.stations.map((st, i) => (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={s.playing && i === s.index}
                aria-label={`${st.name}, ${st.freq} FM`}
                data-sfx="none"
                className={`rslot ${s.playing && i === s.index ? 'cur' : ''}`}
                onClick={() => radio.play(i)}
              >
                <RadioLogo id={st.id} size={64} />
              </button>
            ))}
          </div>
          <div className="radio-now" title="Music is generated live in your browser">
            <b>{s.playing ? station.name : 'Radio off'}</b>
            <span>{s.playing ? `${station.freq} FM` : 'Pick a station'}</span>
          </div>
        </div>
      )}
    </div>
  );
}
