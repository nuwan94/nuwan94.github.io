import { useEffect, useRef, useState } from 'react';
import { posterFor } from '@/data/posters';
import { a11y } from '@/lib/a11y';

// A project card's video. The card is a plain still; the <video> is only added
// once the page has settled and the card is on screen, because a page full of
// video elements is slow to load even when none of them play. Visitors who
// reduce motion or save data keep the still.
// `eager` loads the still at once, for cards at the top of the page.
export function CardVideo({ src, eager }: { src: string; eager?: boolean }) {
  const still = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!still.current || saveData) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.5 });
    io.observe(still.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!onScreen || a11y.state.reduceMotion) {
      video.current?.pause();
      return;
    }
    if (video.current) {
      video.current.play().catch(() => {});
      return;
    }
    // Only for a card someone stops at, and not while the page is loading.
    let timer = 0;
    const start = () => (timer = window.setTimeout(() => setMounted(true), 700));
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('load', start);
    };
  }, [onScreen]);

  return (
    <>
      <img ref={still} src={posterFor(src)} alt="" loading={eager ? 'eager' : 'lazy'} />
      {/* Hidden until it has a frame to show, so it never blanks the still. */}
      {mounted && (
        <video
          ref={video}
          src={src}
          className={playing ? 'on' : ''}
          onPlaying={() => setPlaying(true)}
          autoPlay
          muted
          loop
          playsInline
        />
      )}
    </>
  );
}
