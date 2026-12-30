import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { callLink } from '@/data/links';
import { track } from '@/lib/track';

const lengths = [15, 30] as const;

// My Cal.com calendar in a popup. Nothing loads from Cal.com until it opens,
// and it shows the times in the visitor's own time zone.
function BookCall({ onClose }: { onClose: () => void }) {
  const [minutes, setMinutes] = useState<(typeof lengths)[number]>(30);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Esc closes the dialog instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [onClose]);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    track('book-call-open');
    return () => before?.focus();
  }, []);

  return createPortal(
    <div className="fit call" role="dialog" aria-modal="true" aria-label="Book a call with Nuwan" onClick={onClose}>
      <div className="box" ref={ref} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="x" aria-label="Close" onClick={onClose}>
          ×
        </button>
        <h3>Book a call</h3>
        <div className="call-bar">
          <fieldset className="wp-switch">
            <legend>How long?</legend>
            <div>
              {lengths.map((n) => (
                <label key={n}>
                  <input type="radio" name="call-length" checked={n === minutes} onChange={() => setMinutes(n)} />
                  {n} min
                </label>
              ))}
            </div>
          </fieldset>
          <a href={callLink(minutes)} target="_blank" rel="noreferrer">
            Open on Cal.com ↗
          </a>
        </div>
        <div className="call-frame">
          <span>Loading my calendar…</span>
          <iframe
            key={minutes}
            src={`${callLink(minutes)}?theme=dark`}
            title={`Pick a time for a ${minutes} minute call`}
          />
        </div>
      </div>
    </div>,
    document.querySelector('.gta') ?? document.body,
  );
}

export function BookCallButton({
  className,
  title,
  children,
}: {
  className: string;
  title?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} title={title} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && <BookCall onClose={() => setOpen(false)} />}
    </>
  );
}
