import type { ReactNode } from 'react';
import {
  AppWindow,
  ClipboardCheck,
  Cloud,
  Cpu,
  Database,
  FileDown,
  Gamepad2,
  Map,
  Server,
  type LucideIcon,
} from 'lucide-react';
import { art } from '@/data/art';
import type { Accent } from '@/data/profile';
import { useModeText } from '@/lib/modes';

// Heading row at the top of each menu screen.
// `as` drops it to an h2 where the page has its own h1.
export function ScreenHead({
  kicker,
  title,
  meta,
  as: Heading = 'h1',
}: {
  kicker: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  as?: 'h1' | 'h2';
}) {
  const t = useModeText();
  if (typeof kicker === 'string') kicker = t(kicker);
  return (
    <header className="screen-head">
      <div>
        <small>{kicker}</small>
        <Heading>{title}</Heading>
      </div>
      {meta && <span className="meta">{meta}</span>}
    </header>
  );
}

// Fallback glyphs for icon art that hasn't been generated yet.
const glyphs: Record<string, LucideIcon> = {
  frontend: AppWindow,
  backend: Server,
  database: Database,
  cloud: Cloud,
  ai: Cpu,
  practices: ClipboardCheck,
  games: Gamepad2,
  map: Map,
  cv: FileDown,
};

// Shows src/assets/gta/icon-<name>.* when it exists, otherwise a glossy tile
// with a line icon in the same spot.
export function ArtIcon({ name, accent = 'pink' }: { name: string; accent?: Accent }) {
  const src = art(`icon-${name}`);
  if (src) {
    return (
      <span className="ico art">
        <img src={src} alt="" />
      </span>
    );
  }
  const Glyph = glyphs[name] ?? Cpu;
  return (
    <span className={`ico ${accent === 'cyan' ? 'cyan' : ''}`} aria-hidden>
      <Glyph strokeWidth={1.8} />
    </span>
  );
}
