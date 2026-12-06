import { useRef, useState } from 'react';
import { progress } from '@/lib/progress';
import { track } from '@/lib/track';

export type Slide = { kind: 'video' | 'image'; src: string };

// A screenshot carousel for a project page: arrows, dots, swipe. The first slide
// is the project's cover (video or image), the rest are screenshots.
export function Carousel({ slides, name }: { slides: Slide[]; name: string }) {
  const [i, setI] = useState(0);
  const start = useRef<number | null>(null);
  const viewed = useRef(false);
  const go = (n: number) => {
    // Counted once per visit to a project page: someone looked past the cover.
    if (!viewed.current) {
      viewed.current = true;
      progress.once('ach-gallery');
      track('gallery-view', { project: name });
    }
    setI((n + slides.length) % slides.length);
  };
  const s = slides[i];

  return (
    <div
      className="carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${name} screenshots`}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        if (start.current !== null && Math.abs(e.clientX - start.current) > 50)
          go(i + (e.clientX < start.current ? 1 : -1));
        start.current = null;
      }}
    >
      {s.kind === 'video' ? (
        <video key={s.src} src={s.src} autoPlay muted loop playsInline />
      ) : (
        <img key={s.src} src={s.src} alt={`${name} screenshot ${i + 1} of ${slides.length}`} draggable={false} />
      )}
      <button type="button" className="car-nav car-prev" aria-label="Previous screenshot" onClick={() => go(i - 1)}>
        ‹
      </button>
      <button type="button" className="car-nav car-next" aria-label="Next screenshot" onClick={() => go(i + 1)}>
        ›
      </button>
      <div className="dots" role="tablist">
        {slides.map((x, n) => (
          <button
            key={x.src}
            type="button"
            role="tab"
            aria-selected={n === i}
            aria-label={`Screenshot ${n + 1}`}
            className={n === i ? 'on' : ''}
            onClick={() => go(n)}
          />
        ))}
      </div>
    </div>
  );
}
