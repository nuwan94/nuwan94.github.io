import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, FileType, UserRoundSearch } from 'lucide-react';

const files = [
  { href: '/Nuwan-Alawatta-CV.pdf', label: 'PDF', note: 'Best for reading and printing', size: '326 KB', Icon: FileText },
  { href: '/Nuwan-Alawatta-CV.docx', label: 'Word (.docx)', note: 'Editable, for job portals', size: '32 KB', Icon: FileType },
];

// "Download CV" opens a small menu to pick the file type.
export function CvButton() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    // Esc closes the menu instead of leaving the screen.
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
      ref.current?.querySelector<HTMLElement>('.bigbtn')?.focus();
    };
    document.addEventListener('mousedown', away);
    window.addEventListener('keydown', esc, true);
    ref.current?.querySelector<HTMLElement>('.cv-menu a')?.focus();
    return () => {
      document.removeEventListener('mousedown', away);
      window.removeEventListener('keydown', esc, true);
    };
  }, [open]);

  return (
    <div className="cv-wrap" ref={ref}>
      <button className="bigbtn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <b>Download CV</b>
        <small>PDF, Word or one-page summary</small>
      </button>
      {open && (
        <div className="cv-menu" role="menu" aria-label="CV file type">
          {files.map(({ href, label, note, size, Icon }) => (
            <a key={href} role="menuitem" href={href} download onClick={() => setOpen(false)}>
              <Icon width={22} height={22} />
              <span>
                <b>{label}</b>
                <small>{note}</small>
              </span>
              <em>{size}</em>
            </a>
          ))}
          <Link role="menuitem" to="/recruiter">
            <UserRoundSearch width={22} height={22} />
            <span>
              <b>Recruiter summary</b>
              <small>One page, nothing to download</small>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
