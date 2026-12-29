import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserRoundSearch } from 'lucide-react';
import { MailIcon, WhatsAppIcon } from '@/components/site/icons';
import { cvRequest, isExternal } from '@/data/links';
import { track } from '@/lib/track';

const ways = [
  { by: 'email', href: cvRequest.email, label: 'By email', Icon: MailIcon },
  { by: 'whatsapp', href: cvRequest.whatsapp, label: 'On WhatsApp', Icon: WhatsAppIcon },
];

// "Request CV" opens a small menu to pick how to ask for it.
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
        <b>Request CV</b>
        <small>Email, WhatsApp or summary</small>
      </button>
      {open && (
        <div className="cv-menu" role="menu" aria-label="Request my CV">
          {ways.map(({ by, href, label, Icon }) => (
            <a
              key={by}
              role="menuitem"
              href={href}
              target={isExternal(href) ? '_blank' : undefined}
              rel={isExternal(href) ? 'noreferrer' : undefined}
              onClick={() => {
                track('cv-request', { by });
                setOpen(false);
              }}
            >
              <Icon width={22} height={22} />
              <span>
                <b>{label}</b>
                <small>Opens with the message written</small>
              </span>
            </a>
          ))}
          <Link role="menuitem" to="/recruiter">
            <UserRoundSearch width={22} height={22} />
            <span>
              <b>Recruiter summary</b>
              <small>One page, no need to ask</small>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
