import { useEffect, useRef, useState } from 'react';
import { Accessibility as AccessIcon } from 'lucide-react';
import { a11y, useA11y, type A11y } from '@/lib/a11y';

const options: { key: keyof A11y; label: string; note: string }[] = [
  { key: 'reduceMotion', label: 'Reduce motion', note: 'Stops animations, floating logos and effects' },
  { key: 'contrast', label: 'High contrast', note: 'Brighter text and stronger borders' },
  { key: 'largeText', label: 'Larger text', note: 'Scales the whole interface up' },
];

// Footer button and a small settings popup.
export function Accessibility() {
  const s = useA11y();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    // Esc closes the popup instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
    };
    document.addEventListener('mousedown', away);
    window.addEventListener('keydown', esc, true);
    return () => {
      document.removeEventListener('mousedown', away);
      window.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  return (
    <div className="a11y" ref={ref}>
      <button
        type="button"
        className="a11y-btn"
        data-sfx="none"
        aria-label="Accessibility settings"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Accessibility"
        onClick={() => setOpen((o) => !o)}
      >
        <AccessIcon size={16} />
      </button>
      {open && (
        <div className="a11y-pop" role="dialog" aria-label="Accessibility settings">
          <b>Accessibility</b>
          {options.map((o) => (
            <button
              key={o.key}
              type="button"
              role="switch"
              aria-checked={s[o.key]}
              data-sfx="none"
              className="a11y-row"
              onClick={() => a11y.set({ [o.key]: !s[o.key] })}
            >
              <span>
                <b>{o.label}</b>
                <small>{o.note}</small>
              </span>
              <i className={s[o.key] ? 'on' : ''} aria-hidden="true" />
            </button>
          ))}
          <button type="button" className="a11y-reset" data-sfx="none" onClick={() => a11y.reset()}>
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}
