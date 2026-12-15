import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Lock, Trophy, X } from 'lucide-react';
import { HAS_BANNER, TROPHIES, unlockedIds } from '@/lib/achievements';
import { useFound } from '@/lib/progress';
import { sfx } from '@/lib/sfx';
import { track } from '@/lib/track';
import { PlatinumNote } from './PlatinumNote';

export const OPEN_TROPHIES = 'trophies:open';
export const OPEN_CHEATS = 'cheats:open';

function markSwap() {
  const root = document.documentElement;
  root.setAttribute('data-pause-swap', '');
  window.setTimeout(() => root.removeAttribute('data-pause-swap'), 500);
}

// The two pause-menu pages share one header: switch between them, or close.
export function PauseHeader({ active, onClose }: { active: 'cheats' | 'trophies'; onClose: () => void }) {
  const go = (to: 'cheats' | 'trophies') => {
    if (to === active) return;
    // Swapping pages shouldn't replay the open animation: that reads as a flash.
    markSwap();
    onClose();
    window.dispatchEvent(new Event(to === 'cheats' ? OPEN_CHEATS : OPEN_TROPHIES));
  };
  return (
    <div className="pause-head">
      <div className="pause-tabs" role="tablist">
        {(['cheats', 'trophies'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={t === active}
            className={t === active ? 'on' : ''}
            onClick={() => go(t)}
          >
            {t === 'cheats' ? 'Cheats' : 'Trophies'}
          </button>
        ))}
      </div>
      <button type="button" className="pause-x" aria-label="Close" onClick={onClose}>
        <X size={18} />
      </button>
    </div>
  );
}

// Footer button: the trophy count, opens the popup.
export function TrophyButton() {
  const state = useFound();
  const n = unlockedIds(state).length;
  return (
    <button
      type="button"
      className="trophy-btn"
      data-sfx="none"
      aria-label={`Trophies, ${n} of ${TROPHIES.length}`}
      onClick={() => window.dispatchEvent(new Event(OPEN_TROPHIES))}
    >
      <Trophy size={15} />
      {n} / {TROPHIES.length}
    </button>
  );
}

// The popup, plus a toast when a trophy unlocks.
export function Achievements() {
  const state = useFound();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<{ title: string; id: number } | null>(null);
  const ids = unlockedIds(state);
  const seen = useRef(new Set(ids)); // what was already earned when the page loaded
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      track('trophies-open');
      setOpen(true);
    };
    window.addEventListener(OPEN_TROPHIES, show);
    return () => window.removeEventListener(OPEN_TROPHIES, show);
  }, []);

  useEffect(() => {
    const fresh = ids.filter((id) => !seen.current.has(id));
    if (!fresh.length) return;
    fresh.forEach((id) => seen.current.add(id));
    const shown = fresh.find((id) => !HAS_BANNER.has(id));
    if (!shown) return;
    sfx.play('confirm');
    setToast({ title: TROPHIES.find((t) => t.id === shown)!.title, id: Date.now() });
  }, [ids]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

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

  const done = new Set(ids);
  const pct = ids.length / TROPHIES.length;
  const groups = [...new Set(TROPHIES.map((t) => t.group))].map(
    (g) => [g, TROPHIES.filter((t) => t.group === g)] as const,
  );

  return (
    <>
      {toast && (
        <div key={toast.id} className="trophy-toast" role="status">
          <Trophy size={22} />
          <span>
            <small>Trophy unlocked</small>
            <b>{toast.title}</b>
          </span>
        </div>
      )}
      {open && (
        <div className="pause" role="dialog" aria-modal="true" aria-label="Trophies" onClick={() => setOpen(false)}>
          <div className="box" ref={boxRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
            <PauseHeader active="trophies" onClose={() => setOpen(false)} />
            <div className="pause-body">
              <div className="meter">
                <div className="meter-top">
                  <b>
                    {ids.length} <small>of {TROPHIES.length} unlocked</small>
                  </b>
                  <span>{Math.round(pct * 100)}%</span>
                </div>
                <div className="track">
                  <i style={{ width: `${pct * 100}%` }} />
                </div>
              </div>
              {done.has('platinum') && <PlatinumNote sent={state.shown.includes('feedback-sent')} />}
              {groups.map(([group, list]) => (
                <section key={group}>
                  <h4>
                    {group}
                    <em>
                      {list.filter((t) => done.has(t.id)).length} / {list.length}
                    </em>
                  </h4>
                  <ul>
                    {list.map((t, n) => {
                      const got = done.has(t.id);
                      return (
                        <li key={t.id} className={got ? 'got gold' : ''} style={{ '--i': n } as CSSProperties}>
                          <span className="ico">{got ? <Trophy size={18} /> : <Lock size={16} />}</span>
                          <span className="txt">
                            <b>{got ? t.title : '???'}</b>
                            <small>{t.hint}</small>
                          </span>
                          {got && <em>Unlocked</em>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
              <p className="pause-foot">
                Saved in this browser only · <kbd>Esc</kbd> to close
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
