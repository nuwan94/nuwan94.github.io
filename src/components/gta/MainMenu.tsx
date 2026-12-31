import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Volume2, VolumeX } from 'lucide-react';
import { art } from '@/data/art';
import { sfx } from '@/lib/sfx';
import { tabFor, tabs } from './nav';
import { useUiFx } from './fx';
import { MyClock } from './MyClock';
import { TrophyButton } from './Achievements';
import { Accessibility } from './Accessibility';
import { useModeText } from '@/lib/modes';

const SITE_TITLE = 'Nuwan Alawatta — Remote Full-Stack Engineer, Java & React';

// The whole site is one pause-menu window: tabs in the top bar swap the screen
// below instead of scrolling a long page. Q / E switch tabs, Esc goes back,
// M toggles sound.
export function MainMenu() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tab = tabFor(pathname);
  const sound = useSyncExternalStore(
    sfx.subscribe,
    () => sfx.enabled,
    () => true,
  );
  const screenRef = useRef<HTMLDivElement>(null);
  const t = useModeText();
  const tabsRef = useRef<HTMLDivElement>(null);
  useUiFx();

  // Project pages set their own title; tab screens get the tab name.
  useEffect(() => {
    if (pathname !== tab.path) return;
    document.title = tab.id === 'profile' ? SITE_TITLE : `${tab.title} — Nuwan Alawatta`;
  }, [pathname, tab]);

  // Each screen starts at its top.
  useEffect(() => {
    screenRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [pathname]);

  // On narrow screens the tab strip scrolls sideways; keep the active tab visible.
  useEffect(() => {
    const strip = tabsRef.current;
    const active = strip?.querySelector<HTMLElement>('.tab.active');
    if (strip && active) {
      strip.scrollTo({ left: active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
    }
  }, [tab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      const key = e.key.toLowerCase();
      if (key === 'q' || key === 'e') {
        const i = tabs.findIndex((x) => x.id === tab.id) + (key === 'e' ? 1 : -1);
        if (i < 0 || i >= tabs.length) return;
        sfx.play('whoosh');
        navigate(tabs[i].path);
      } else if (key === 'escape') {
        if (pathname === '/') return;
        sfx.play('select');
        navigate(/^\/(projects|articles)\//.test(pathname) ? pathname.slice(0, pathname.lastIndexOf('/')) : '/');
      } else if (key === 'm') {
        sfx.setEnabled(!sfx.enabled);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tab, pathname, navigate]);

  return (
    <div className="page">
      <div className="frame main">
        <header className="bar menubar">
          <Link to="/" className="brand" aria-label="nuwan.dev, back to profile">
            <img src={art('avatar-small')} alt="" />
            <span>
              <b>nuwan</b>.dev
            </span>
          </Link>
          <nav className="tabs-wrap" aria-label="Main menu">
            <span className="key" aria-hidden>
              Q
            </span>
            <div className="tabs" ref={tabsRef}>
              {tabs.map((t) => (
                <NavLink key={t.id} to={t.path} end={t.path === '/'} className="tab">
                  {t.label}
                </NavLink>
              ))}
            </div>
            <span className="key" aria-hidden>
              E
            </span>
          </nav>
          <MyClock />
        </header>

        <main className="screen" ref={screenRef}>
          {/* keyed so each screen plays its entry animation */}
          <div className="view" key={pathname}>
            <Outlet />
          </div>
        </main>

        <footer className="hints">
          <span className="hint">
            <kbd>Q</kbd>
            <kbd>E</kbd> Switch tab
          </span>
          <span className="hint">
            <kbd>Esc</kbd> Back
          </span>
          <button
            className={`sfx ${sound ? 'on' : ''}`}
            data-sfx="none"
            aria-pressed={sound}
            onClick={() => sfx.setEnabled(!sound)}
          >
            {sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
            Sound {sound ? 'on' : 'off'}
            <kbd>M</kbd>
          </button>
          <TrophyButton />
          <Accessibility />
          <span className="copy">{t('© 2026 Nuwan Alawatta')}</span>
        </footer>
      </div>
    </div>
  );
}
